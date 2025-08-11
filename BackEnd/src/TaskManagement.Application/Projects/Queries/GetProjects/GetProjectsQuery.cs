using MediatR;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Projects.Queries.GetProjects;

public class GetProjectsQuery : IRequest<List<ProjectDto>> { }


