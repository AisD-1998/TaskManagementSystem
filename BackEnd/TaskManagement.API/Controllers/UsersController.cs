using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using TaskManagement.Application.Users.Commands.CreateUser;
using TaskManagement.Application.Users.Commands.DeleteUser;
using TaskManagement.Application.Users.Commands.UpdateUser;
using TaskManagement.Application.Users.Queries.GetUsers;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;
    public UsersController(IMediator mediator) { _mediator = mediator; }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _mediator.Send(new GetUsersQuery()));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
        => Ok(await _mediator.Send(new TaskManagement.Application.Users.Queries.GetUserById.GetUserByIdQuery { Id = id }));

    [HttpPost]
    [Authorize(Policy = "ManagerOnly")]
    public async Task<IActionResult> Create([FromBody] CreateUserCommand cmd)
    {
        var id = await _mediator.Send(cmd);
        return CreatedAtAction(nameof(GetById), new { id }, id);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "ManagerOnly")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserCommand cmd)
    {
        if (id != cmd.Id) return BadRequest("ID mismatch");
        return await _mediator.Send(cmd) ? NoContent() : NotFound();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "ManagerOnly")]
    public async Task<IActionResult> Delete(Guid id)
        => await _mediator.Send(new DeleteUserCommand { Id = id }) ? NoContent() : NotFound();
}


