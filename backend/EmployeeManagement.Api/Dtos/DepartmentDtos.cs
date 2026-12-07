using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.Dtos;

public record DepartmentDto(int Id, string Name, int EmployeeCount);

public class DepartmentUpsertDto
{
    [Required, StringLength(100, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;
}
