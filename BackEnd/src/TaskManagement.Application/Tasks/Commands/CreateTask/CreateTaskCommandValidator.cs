using FluentValidation;

namespace TaskManagement.Application.Tasks.Commands.CreateTask;

public class CreateTaskCommandValidator : AbstractValidator<CreateTaskCommand>
{
    public CreateTaskCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Description).NotEmpty();
        RuleFor(x => x.Priority).NotEmpty();
        RuleFor(x => x.Status).NotEmpty();
        RuleFor(x => x.ProjectId).NotEmpty();

        // If status is not Completed, require DueDate and it must be today or future
        When(x => !string.Equals(x.Status, "Completed", StringComparison.OrdinalIgnoreCase), () =>
        {
            RuleFor(x => x.DueDate)
                .NotNull().WithMessage("Due date is required.")
                .Must(d => d == null || d.Value.Date >= DateTime.UtcNow.Date)
                .WithMessage("Due date must be today or in the future.");
        });

        // If status is Completed, require CompletedDate and it must be today or past
        When(x => string.Equals(x.Status, "Completed", StringComparison.OrdinalIgnoreCase), () =>
        {
            RuleFor(x => x.CompletedDate)
                .NotNull().WithMessage("Completed date is required when status is Completed.")
                .Must(d => d == null || d.Value.Date <= DateTime.UtcNow.Date)
                .WithMessage("Completed date cannot be in the future.");
        });
    }
}


