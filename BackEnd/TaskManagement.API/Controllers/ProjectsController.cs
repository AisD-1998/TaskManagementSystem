using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using TaskManagement.Application.Projects.Commands.CreateProject;
using TaskManagement.Application.Projects.Commands.DeleteProject;
using TaskManagement.Application.Projects.Commands.UpdateProject;
using TaskManagement.Application.Projects.Queries.GetProjects;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly IMediator _mediator;
    public ProjectsController(IMediator mediator) { _mediator = mediator; }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _mediator.Send(new GetProjectsQuery()));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
        => Ok(await _mediator.Send(new TaskManagement.Application.Projects.Queries.GetProjectById.GetProjectByIdQuery { Id = id }));

    [HttpPost]
    [Authorize(Policy = "ManagerOnly")]
    public async Task<IActionResult> Create([FromBody] CreateProjectCommand cmd)
    {
        var id = await _mediator.Send(cmd);
        return CreatedAtAction(nameof(GetById), new { id }, id);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "ManagerOnly")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProjectCommand cmd)
    {
        if (id != cmd.Id) return BadRequest("ID mismatch");
        return await _mediator.Send(cmd) ? NoContent() : NotFound();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "ManagerOnly")]
    public async Task<IActionResult> Delete(Guid id)
        => await _mediator.Send(new DeleteProjectCommand { Id = id }) ? NoContent() : NotFound();
}


