using FluentValidation;

namespace TaskManagement.Application.Projects.Commands.CreateProject;

public class CreateProjectCommandValidator : AbstractValidator<CreateProjectCommand>
{
    public CreateProjectCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Status)
            .Must(s => new[] { "Active", "Archived" }.Contains(s))
            .WithMessage("Invalid status");

        When(x => x.StartDate.HasValue && x.EndDate.HasValue, () =>
        {
            RuleFor(x => x.EndDate)!
                .GreaterThanOrEqualTo(x => x.StartDate)
                .WithMessage("End date must be on or after start date");
        });
    }
}


