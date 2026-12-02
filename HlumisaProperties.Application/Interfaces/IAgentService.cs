using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using HlumisaProperties.Domain.Entities;

namespace HlumisaProperties.Application.Interfaces
{
    public interface IAgentService
    {
        Task<Agent> CreateAsync(Agent agent);
        Task<Agent> GetByIdAsync(int id);
        Task<IEnumerable<Agent>> GetAllAsync();
        Task<IEnumerable<Agent>> GetActiveAsync();
        Task<Agent> UpdateAsync(Agent agent);
        Task<bool> DeleteAsync(int id);
        Task<Agent> ToggleDiscardedAsync(int id);
        Task<bool> ExistsAsync(string fullName, string phoneNumber);
    }
}
