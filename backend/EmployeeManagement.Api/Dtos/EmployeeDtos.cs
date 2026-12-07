using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.Dtos;

public record EmployeeDto(
    int Id,
    string FirstName,
    string LastName,
    string Email,
    string Phone,
    string Role,
    decimal Salary,
    DateTime HireDate,
    int DepartmentId,
    string? DepartmentName);

public class EmployeeUpsertDto
{
    [Required, StringLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required, StringLength(100)]
    public string LastName { get; set; } = string.Empty;

    [Required, EmailAddress, StringLength(200)]
    public string Email { get; set; } = string.Empty;

    [StringLength(50)]
    public string Phone { get; set; } = string.Empty;

    [StringLength(100)]
    public string Role { get; set; } = string.Empty;

    [Required, Range(0, 100_000_000)]
    public decimal? Salary { get; set; }

    [Required]
    public DateTime? HireDate { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "DepartmentId is required.")]
    public int DepartmentId { get; set; }
}
