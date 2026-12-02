using HlumisaProperties.Application.Interfaces;
using HlumisaProperties.Domain;
using HlumisaProperties.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace HlumisaProperties.Infrastructure.Services
{
    public class AgentService : IAgentService
    {
        private readonly ApplicationDbContext _context;

        public AgentService(ApplicationDbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<Agent> CreateAsync(Agent agent)
        {
            if (agent == null)
                throw new ArgumentNullException(nameof(agent));

            agent.CreatedAt = DateTime.UtcNow;
            agent.UpdatedAt = DateTime.UtcNow;

            _context.Set<Agent>().Add(agent);
            await _context.SaveChangesAsync();

            return agent;
        }

        public async Task<bool> ExistsAsync(string fullName, string phoneNumber)
        {
            if (string.IsNullOrWhiteSpace(fullName) || string.IsNullOrWhiteSpace(phoneNumber))
                return false;

            var normalizedName = fullName.Trim().ToLowerInvariant();
            var normalizedPhone = phoneNumber.Trim();

            return await _context.Set<Agent>()
                .AsNoTracking()
                .AnyAsync(e =>
                    e.FullName.Trim().ToLower() == normalizedName &&
                    e.PhoneNumber.Trim() == normalizedPhone);
        }

        public async Task<Agent> GetByIdAsync(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Agent ID must be greater than 0", nameof(id));

            return await _context.Set<Agent>()
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.Id == id);
        }

        public async Task<IEnumerable<Agent>> GetAllAsync()
        {
            return await _context.Set<Agent>()
                .AsNoTracking()
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<Agent>> GetActiveAsync()
        {
            return await _context.Set<Agent>()
                .AsNoTracking()
                .Where(e => !e.IsDiscarded)
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();
        }

        public async Task<Agent> UpdateAsync(Agent agent)
        {
            if (agent == null)
                throw new ArgumentNullException(nameof(agent));

            if (agent.Id <= 0)
                throw new ArgumentException("Agent ID must be greater than 0", nameof(agent.Id));

            var existing = await _context.Set<Agent>().FindAsync(agent.Id);
            if (existing == null)
                return null;

            existing.FullName = agent.FullName;
            existing.PhoneNumber = agent.PhoneNumber;
            existing.Email = agent.Email;
            existing.Area = agent.Area;
            existing.IsDiscarded = agent.IsDiscarded;
            existing.UpdatedAt = DateTime.UtcNow;

            _context.Set<Agent>().Update(existing);
            await _context.SaveChangesAsync();

            return existing;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Agent ID must be greater than 0", nameof(id));

            var agent = await _context.Set<Agent>().FindAsync(id);
            if (agent == null)
                return false;

            _context.Set<Agent>().Remove(agent);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<Agent> ToggleDiscardedAsync(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Agent ID must be greater than 0", nameof(id));

            var existing = await _context.Set<Agent>().FindAsync(id);
            if (existing == null)
                return null;

            existing.IsDiscarded = !existing.IsDiscarded;
            existing.UpdatedAt = DateTime.UtcNow;

            _context.Set<Agent>().Update(existing);
            await _context.SaveChangesAsync();

            return existing;
        }
    }
}
