using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.Dtos;
using EmployeeManagement.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmployeesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetAll(
        [FromQuery] int? departmentId,
        [FromQuery] string? search)
    {
        var query = db.Employees.AsNoTracking().Include(e => e.Department).AsQueryable();

        if (departmentId.HasValue)
        {
            query = query.Where(e => e.DepartmentId == departmentId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(e =>
                EF.Functions.Like(e.FirstName, term) ||
                EF.Functions.Like(e.LastName, term) ||
                EF.Functions.Like(e.Email, term) ||
                EF.Functions.Like(e.Role, term));
        }

        var employees = await query
            .OrderBy(e => e.LastName).ThenBy(e => e.FirstName)
            .ToListAsync();

        return Ok(employees.Select(ToDto));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<EmployeeDto>> GetById(int id)
    {
        var employee = await db.Employees.AsNoTracking()
            .Include(e => e.Department)
            .FirstOrDefaultAsync(e => e.Id == id);

        return employee is null ? NotFound() : Ok(ToDto(employee));
    }

    [HttpPost]
    public async Task<ActionResult<EmployeeDto>> Create(EmployeeUpsertDto dto)
    {
        var error = await ValidateAsync(dto, null);
        if (error is not null) return error;

        var employee = new Employee();
        Apply(dto, employee);
        db.Employees.Add(employee);
        await db.SaveChangesAsync();

        await db.Entry(employee).Reference(e => e.Department).LoadAsync();
        return CreatedAtAction(nameof(GetById), new { id = employee.Id }, ToDto(employee));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<EmployeeDto>> Update(int id, EmployeeUpsertDto dto)
    {
        var employee = await db.Employees.FindAsync(id);
        if (employee is null) return NotFound();

        var error = await ValidateAsync(dto, id);
        if (error is not null) return error;

        Apply(dto, employee);
        await db.SaveChangesAsync();

        await db.Entry(employee).Reference(e => e.Department).LoadAsync();
        return Ok(ToDto(employee));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var employee = await db.Employees.FindAsync(id);
        if (employee is null) return NotFound();

        db.Employees.Remove(employee);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<ActionResult?> ValidateAsync(EmployeeUpsertDto dto, int? currentId)
    {
        if (!await db.Departments.AnyAsync(d => d.Id == dto.DepartmentId))
        {
            ModelState.AddModelError(nameof(dto.DepartmentId), $"Department {dto.DepartmentId} does not exist.");
            return ValidationProblem(ModelState);
        }

        var email = NormalizeEmail(dto.Email);
        if (await db.Employees.AnyAsync(e => e.Email == email && e.Id != currentId))
        {
            return Conflict(new ProblemDetails
            {
                Title = "Duplicate email",
                Detail = $"An employee with email '{email}' already exists.",
                Status = StatusCodes.Status409Conflict,
            });
        }

        return null;
    }

    private static void Apply(EmployeeUpsertDto dto, Employee employee)
    {
        employee.FirstName = dto.FirstName.Trim();
        employee.LastName = dto.LastName.Trim();
        employee.Email = NormalizeEmail(dto.Email);
        employee.Phone = dto.Phone.Trim();
        employee.Role = dto.Role.Trim();
        employee.Salary = dto.Salary!.Value;
        employee.HireDate = dto.HireDate!.Value.Date;
        employee.DepartmentId = dto.DepartmentId;
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    private static EmployeeDto ToDto(Employee e) => new(
        e.Id, e.FirstName, e.LastName, e.Email, e.Phone, e.Role,
        e.Salary, e.HireDate, e.DepartmentId, e.Department?.Name);
}
