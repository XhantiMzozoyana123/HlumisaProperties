using HlumisaProperties.Application.Interfaces;
using HlumisaProperties.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HlumisaProperties.Api.Controllers
{
    /// <summary>
    /// Manages agents — property agents who sign up via the agent landing page.
    ///
    /// Entity: Agent (inherits BaseEntity)
    /// Columns:
    ///   - Id (int)         : Primary key (from BaseEntity).
    ///   - CreatedAt        : Record creation timestamp (from BaseEntity).
    ///   - UpdatedAt        : Last modification timestamp (from BaseEntity).
    ///   - FullName (string): Full name of the agent.
    ///   - PhoneNumber      : Phone number of the agent.
    ///   - Email (string)   : Email address of the agent.
    ///   - Area (string)    : Area/suburb the agent operates in.
    ///   - IsDiscarded (bool): Whether the agent has been greyed out/discarded.
    ///
    /// Responsibility: exposes CRUD plus toggle-discard for agents
    /// via <see cref="IAgentService"/>.
    /// </summary>
    [ApiController]
    [Route("api/agents")]
    public class AgentsController : ControllerBase
    {
        private readonly IAgentService _agentService;

        public AgentsController(IAgentService agentService)
        {
            _agentService = agentService;
        }

        // ====== CREATE (PUBLIC - for agent landing page) ======

        /// <summary>
        /// Public endpoint to create a new agent from the landing page. No authentication required.
        /// </summary>
        [AllowAnonymous]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Agent agent)
        {
            if (agent == null)
                return BadRequest("Agent payload is required.");

            // Check for duplicate submission (same name + phone already in the system)
            var isDuplicate = await _agentService.ExistsAsync(agent.FullName, agent.PhoneNumber);
            if (isDuplicate)
                return Conflict(new { message = "DUPLICATE_AGENT" });

            var created = await _agentService.CreateAsync(agent);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        // ====== READ (AUTHENTICATED) ======

        /// <summary>
        /// Retrieves a single agent by its primary key (Id). Returns 404 if not found.
        /// </summary>
        [Authorize]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var agent = await _agentService.GetByIdAsync(id);
            if (agent == null)
                return NotFound();

            return Ok(agent);
        }

        /// <summary>
        /// Retrieves every agent in the system.
        /// </summary>
        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var agents = await _agentService.GetAllAsync();
            return Ok(agents);
        }

        /// <summary>
        /// Retrieves only active (non-discarded) agents.
        /// </summary>
        [Authorize]
        [HttpGet("active")]
        public async Task<IActionResult> GetActive()
        {
            var agents = await _agentService.GetActiveAsync();
            return Ok(agents);
        }

        // ====== UPDATE (AUTHENTICATED) ======

        /// <summary>
        /// Updates an existing agent. The route Id is applied to the body before saving.
        /// Returns 404 if the agent does not exist.
        /// </summary>
        [Authorize]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] Agent agent)
        {
            if (agent == null)
                return BadRequest("Agent payload is required.");

            agent.Id = id;
            var updated = await _agentService.UpdateAsync(agent);
            if (updated == null)
                return NotFound();

            return Ok(updated);
        }

        /// <summary>
        /// Toggles the IsDiscarded flag on an agent (grey out / un-grey).
        /// </summary>
        [Authorize]
        [HttpPatch("{id:int}/toggle-discard")]
        public async Task<IActionResult> ToggleDiscard(int id)
        {
            var updated = await _agentService.ToggleDiscardedAsync(id);
            if (updated == null)
                return NotFound();

            return Ok(updated);
        }

        // ====== DELETE (AUTHENTICATED) ======

        /// <summary>
        /// Deletes an agent by its primary key (Id). Returns 404 if not found.
        /// </summary>
        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var success = await _agentService.DeleteAsync(id);
            if (!success)
                return NotFound();

            return NoContent();
        }
    }
}
