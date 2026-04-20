using Device.Repository.Data;
using Microsoft.EntityFrameworkCore;
using Talabat.APIs.Helpers;
using Talabat.Core.Repositories_and_Contracts;
using Talabat.Repository;
using Wearable_Device.Hubs;
using Wearable_Device.Services;
using Device.Core.Services;
using Device.Service.Services;
using Device.Core.Settings;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.OpenApi.Models;

namespace Wearable_Device
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var webApplicationBuilder = WebApplication.CreateBuilder(args);

            #region Configure Services
            
            // ==================== Controllers ====================
            webApplicationBuilder.Services.AddControllers();
            
            // ==================== JWT Settings ====================
            var jwtSettings = webApplicationBuilder.Configuration.GetSection("JwtSettings");
            webApplicationBuilder.Services.Configure<JwtSettings>(jwtSettings);
            
            var secretKey = jwtSettings.Get<JwtSettings>().SecretKey;
            var key = Encoding.UTF8.GetBytes(secretKey);
            
            // ==================== Authentication ====================
            webApplicationBuilder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.RequireHttpsMetadata = false; // Set to true in production
                options.SaveToken = true;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateIssuer = true,
                    ValidIssuer = jwtSettings.Get<JwtSettings>().Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwtSettings.Get<JwtSettings>().Audience,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero // Remove delay on token expiration
                };
                
                // Support JWT in SignalR (via query string)
                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        var accessToken = context.Request.Query["access_token"];
                        var path = context.HttpContext.Request.Path;
                        
                        if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/sensorHub"))
                        {
                            context.Token = accessToken;
                        }
                        
                        return Task.CompletedTask;
                    }
                };
            });
            
            // ==================== Authorization Policies ====================
            webApplicationBuilder.Services.AddAuthorization(options =>
            {
                options.AddPolicy("PatientOnly", policy => policy.RequireRole("Patient"));
                options.AddPolicy("DoctorOnly", policy => policy.RequireRole("Doctor"));
                options.AddPolicy("SupervisorOnly", policy => policy.RequireRole("Supervisor"));
                options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
                options.AddPolicy("PatientOrDoctor", policy => policy.RequireRole("Patient", "Doctor", "Admin"));
            });

            // ==================== CORS ====================
            webApplicationBuilder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAll",
                    policy =>
                    {
                        policy.AllowAnyOrigin()
                              .AllowAnyMethod()
                              .AllowAnyHeader();
                    });
            });

            // ==================== SignalR ====================
            webApplicationBuilder.Services.AddSignalR();
            
            // ==================== Swagger/OpenAPI ====================
            webApplicationBuilder.Services.AddEndpointsApiExplorer();
            webApplicationBuilder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo 
                { 
                    Title = "Wearable Device API", 
                    Version = "v1",
                    Description = "Medical Wearable Device Monitoring System with JWT Authentication"
                });
                
                // JWT Authentication in Swagger
                options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token in the text input below.\n\nExample: \"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\"",
                    Name = "Authorization",
                    In = ParameterLocation.Header,
                    Type = SecuritySchemeType.ApiKey,
                    Scheme = "Bearer",
                    BearerFormat = "JWT"
                });
                
                options.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            }
                        },
                        Array.Empty<string>()
                    }
                });
            });
            
            // ==================== Database ====================
            webApplicationBuilder.Services.AddDbContext<DeviceDbcontext>(options =>
            {
                options.UseSqlServer(webApplicationBuilder.Configuration.GetConnectionString("DefaultConnection"));
            });

            // ==================== Repository Pattern ====================
            webApplicationBuilder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
            
            // ==================== Application Services ====================
            webApplicationBuilder.Services.AddScoped<IAlertService, AlertService>();
            webApplicationBuilder.Services.AddScoped<IAuthService, AuthService>();
            webApplicationBuilder.Services.AddScoped<ITokenService, TokenService>();
            
            // ==================== AutoMapper ====================
            webApplicationBuilder.Services.AddAutoMapper(typeof(MappingProfile));
            
            // ==================== Background Services ====================
            webApplicationBuilder.Services.AddHostedService<MqttSubscriberService>();
            webApplicationBuilder.Services.AddHostedService<DataCleanupService>();

            #endregion
            var app = webApplicationBuilder.Build();
            app.UseCors("AllowAll");

            #region Configure Middleware Pipeline
            
            // ==================== Development Tools ====================
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI(options =>
                {
                    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Wearable Device API V1");
                    options.RoutePrefix = "swagger";
                });
            }

            // ==================== HTTPS Redirection ====================
            //app.UseHttpsRedirection();

            // ==================== Static Files ====================
            app.UseDefaultFiles();
            app.UseStaticFiles();

            // ==================== CORS ====================
            app.UseCors("AllowAll");

            // ==================== Authentication & Authorization ====================
            // IMPORTANT: Order matters! Authentication must come before Authorization
            app.UseAuthentication();
            app.UseAuthorization();

            // ==================== Controllers ====================
            app.MapControllers();
            
            // ==================== SignalR Hub ====================
            app.MapHub<SensorReadingHub>("/sensorHub");
            
            #endregion
            
            // ==================== Startup Info ====================
            Console.WriteLine("✅ Wearable Device API Started Successfully");
            Console.WriteLine("📡 MQTT Subscriber Service: Active");
            Console.WriteLine("🧹 Data Cleanup Service: Active (runs every hour)");
            Console.WriteLine("🔐 JWT Authentication: Enabled");
            Console.WriteLine("📊 Swagger UI: /swagger");
            Console.WriteLine("🏥 Default Admin: admin@wearable.com / Admin@123");

            app.Run();
        }
    }
}
