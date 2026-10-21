const escalationService = require('../services/serviceRequests/escalation.service');

module.exports = { run: () => escalationService.escalateStaleRequests() };
