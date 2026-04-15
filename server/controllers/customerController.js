const Customer = require('../models/Customer');

exports.getCustomers = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];

    const customers = await Customer.find(filter).sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phone, company, notes, status } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const customer = new Customer({ user: req.user._id, name, email, phone, company, notes, status });
    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getCount = async (req, res) => {
  try {
    const total = await Customer.countDocuments({ user: req.user._id });
    const active = await Customer.countDocuments({ user: req.user._id, status: 'active' });
    res.json({ total, active });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
