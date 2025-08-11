using FluentValidation;

namespace TaskManagement.Application.Projects.Commands.CreateProject;

public class CreateProjectCommandValidator : AbstractValidator<CreateProjectCommand>
{
    public CreateProjectCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Status).Must(s => new[] { "Active", "Completed" }.Contains(s))
            .WithMessage("Invalid status");
    }
}


