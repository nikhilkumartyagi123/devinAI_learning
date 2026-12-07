using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Department> Departments => Set<Department>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Department>(entity =>
        {
            entity.Property(d => d.Name).IsRequired().HasMaxLength(100);
            entity.HasIndex(d => d.Name).IsUnique();
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(200);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.Phone).HasMaxLength(50);
            entity.Property(e => e.Role).HasMaxLength(100);
            // SQLite has no native decimal type; store as REAL so ordering/filtering works.
            entity.Property(e => e.Salary).HasConversion<double>();
            entity.HasOne(e => e.Department)
                .WithMany(d => d.Employees)
                .HasForeignKey(e => e.DepartmentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        SeedData(modelBuilder);
    }

    private static void SeedData(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Department>().HasData(
            new Department { Id = 1, Name = "Engineering" },
            new Department { Id = 2, Name = "Human Resources" },
            new Department { Id = 3, Name = "Sales" },
            new Department { Id = 4, Name = "Finance" });

        modelBuilder.Entity<Employee>().HasData(
            new Employee { Id = 1, FirstName = "Alice", LastName = "Johnson", Email = "alice.johnson@example.com", Phone = "555-0101", Role = "Senior Software Engineer", Salary = 125000m, HireDate = new DateTime(2019, 3, 15), DepartmentId = 1 },
            new Employee { Id = 2, FirstName = "Bob", LastName = "Smith", Email = "bob.smith@example.com", Phone = "555-0102", Role = "Software Engineer", Salary = 95000m, HireDate = new DateTime(2021, 7, 1), DepartmentId = 1 },
            new Employee { Id = 3, FirstName = "Carol", LastName = "Davis", Email = "carol.davis@example.com", Phone = "555-0103", Role = "HR Manager", Salary = 88000m, HireDate = new DateTime(2018, 11, 5), DepartmentId = 2 },
            new Employee { Id = 4, FirstName = "David", LastName = "Martinez", Email = "david.martinez@example.com", Phone = "555-0104", Role = "Account Executive", Salary = 72000m, HireDate = new DateTime(2022, 1, 10), DepartmentId = 3 },
            new Employee { Id = 5, FirstName = "Emma", LastName = "Wilson", Email = "emma.wilson@example.com", Phone = "555-0105", Role = "Financial Analyst", Salary = 81000m, HireDate = new DateTime(2020, 9, 21), DepartmentId = 4 },
            new Employee { Id = 6, FirstName = "Frank", LastName = "Brown", Email = "frank.brown@example.com", Phone = "555-0106", Role = "Sales Manager", Salary = 98000m, HireDate = new DateTime(2017, 5, 30), DepartmentId = 3 });
    }
}
