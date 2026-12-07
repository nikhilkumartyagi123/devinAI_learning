using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.Dtos;
using EmployeeManagement.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DepartmentsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DepartmentDto>>> GetAll()
    {
        var departments = await db.Departments.AsNoTracking()
            .OrderBy(d => d.Name)
            .Select(d => new DepartmentDto(d.Id, d.Name, d.Employees.Count))
            .ToListAsync();

        return Ok(departments);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<DepartmentDto>> GetById(int id)
    {
        var department = await db.Departments.AsNoTracking()
            .Where(d => d.Id == id)
            .Select(d => new DepartmentDto(d.Id, d.Name, d.Employees.Count))
            .FirstOrDefaultAsync();

        return department is null ? NotFound() : Ok(department);
    }

    [HttpPost]
    public async Task<ActionResult<DepartmentDto>> Create(DepartmentUpsertDto dto)
    {
        var name = dto.Name.Trim();
        if (await NameExistsAsync(name, null)) return DuplicateName(name);

        var department = new Department { Name = name };
        db.Departments.Add(department);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = department.Id },
            new DepartmentDto(department.Id, department.Name, 0));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<DepartmentDto>> Update(int id, DepartmentUpsertDto dto)
    {
        var department = await db.Departments.FindAsync(id);
        if (department is null) return NotFound();

        var name = dto.Name.Trim();
        if (await NameExistsAsync(name, id)) return DuplicateName(name);

        department.Name = name;
        await db.SaveChangesAsync();

        var count = await db.Employees.CountAsync(e => e.DepartmentId == id);
        return Ok(new DepartmentDto(department.Id, department.Name, count));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var department = await db.Departments.FindAsync(id);
        if (department is null) return NotFound();

        if (await db.Employees.AnyAsync(e => e.DepartmentId == id))
        {
            return Conflict(new ProblemDetails
            {
                Title = "Department not empty",
                Detail = "Reassign or delete this department's employees before deleting it.",
                Status = StatusCodes.Status409Conflict,
            });
        }

        db.Departments.Remove(department);
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Compared in memory because SQLite's LOWER() only folds ASCII characters.
    private async Task<bool> NameExistsAsync(string name, int? currentId)
    {
        var names = await db.Departments.Where(d => d.Id != currentId).Select(d => d.Name).ToListAsync();
        return names.Any(n => string.Equals(n, name, StringComparison.OrdinalIgnoreCase));
    }

    private ConflictObjectResult DuplicateName(string name) => Conflict(new ProblemDetails
    {
        Title = "Duplicate department",
        Detail = $"A department named '{name}' already exists.",
        Status = StatusCodes.Status409Conflict,
    });
}
