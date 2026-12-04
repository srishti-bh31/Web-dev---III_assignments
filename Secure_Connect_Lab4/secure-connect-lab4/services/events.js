const EventEmitter = require('events');
const appEvents = new EventEmitter();

appEvents.on('userRegistered', (user) => {
  console.log(`Event: new user registered - ${user.email}`);
});

appEvents.on('noteCreated', (note) => {
  console.log(`Event: note created - ${note.title}`);
});

module.exports = appEvents;
