const Event = require("../models/event");
const User = require("../models/user");
const { Op } = require("sequelize");

exports.createEvent = async (req, res) => {
  try {
    const { title, dateTime, location, capacity } = req.body;
    if (capacity <= 0 || capacity > 1000) return res.status(400).json({ message: "Invalid capacity" });

    const event = await Event.create({ title, dateTime, location, capacity });
    res.status(201).json({ eventId: event.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEventDetails = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, { include: User });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.registerForEvent = async (req, res) => {
  try {
    const { userId } = req.body;
    const event = await Event.findByPk(req.params.id, { include: User });
    if (!event) return res.status(404).json({ message: "Event not found" });

    const now = new Date();
    if (new Date(event.dateTime) < now) return res.status(400).json({ message: "Cannot register for past events" });

    const registeredUsers = await event.getUsers();
    if (registeredUsers.length >= event.capacity)
      return res.status(400).json({ message: "Event is full" });

    if (registeredUsers.some(u => u.id === userId))
      return res.status(400).json({ message: "User already registered" });

    const user = await User.findByPk(userId);
    await event.addUser(user);
    res.json({ message: "Registration successful" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.cancelRegistration = async (req, res) => {
  try {
    const { userId } = req.body;
    const event = await Event.findByPk(req.params.id, { include: User });
    const user = await User.findByPk(userId);
    const isRegistered = await event.hasUser(user);

    if (!isRegistered) return res.status(400).json({ message: "User not registered" });

    await event.removeUser(user);
    res.json({ message: "Registration cancelled" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.listUpcomingEvents = async (req, res) => {
  try {
    const now = new Date();
    const events = await Event.findAll({
      where: { dateTime: { [Op.gt]: now } },
      order: [["dateTime", "ASC"], ["location", "ASC"]],
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.eventStats = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, { include: User });
    const total = event.Users.length;
    const remaining = event.capacity - total;
    const percent = ((total / event.capacity) * 100).toFixed(2);

    res.json({ totalRegistrations: total, remainingCapacity: remaining, capacityUsed: `${percent}%` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
