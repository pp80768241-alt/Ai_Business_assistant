const mockResponses = {
  sales: `Here are proven strategies to increase your sales:

**1. Know Your Customer Better**
- Build detailed customer personas
- Conduct regular surveys and feedback sessions
- Track buying patterns using CRM data

**2. Optimize Your Sales Funnel**
- Reduce friction at every stage
- Implement email nurture sequences
- Use retargeting ads for warm leads

**3. Upsell & Cross-sell**
- Bundle complementary products
- Offer premium tiers with more value
- Train your team on consultative selling

**4. Leverage Social Proof**
- Collect and display testimonials
- Showcase case studies
- Get featured in industry publications

**5. Pricing Strategy**
- Test value-based pricing
- Offer limited-time promotions
- Create urgency with scarcity tactics`,

  marketing: `Smart marketing ideas for your business:

**Digital Marketing**
- Create short-form video content (Reels, TikTok)
- Build an email list — it's your most valuable asset
- Optimize your Google Business Profile for local SEO

**Content Strategy**
- Start a blog or YouTube channel in your niche
- Share behind-the-scenes content to build authenticity
- Create how-to guides that solve customer problems

**Community Building**
- Host local events or workshops
- Partner with complementary businesses
- Run referral programs with incentives

**Low-Cost Tactics**
- Collaborate with micro-influencers
- Use WhatsApp/Telegram for customer groups
- Offer exclusive deals to loyal customers`,

  productivity: `Boost your business productivity with these tips:

**Time Management**
- Use the Eisenhower Matrix to prioritize tasks
- Time-block your calendar for deep work
- Batch similar tasks together

**Automation**
- Automate invoicing and follow-ups
- Use Zapier/Make to connect your tools
- Set up email templates for common responses

**Team Management**
- Hold brief daily standups (15 min max)
- Document processes so work isn't stuck in one person's head
- Use project management tools like Trello or Asana

**Focus**
- Do your most important task before checking email
- Limit meetings to necessary ones only
- Review your week every Friday`,

  default: `Great question! Here's some business advice based on best practices:

**Key Principles for Business Success**

1. **Focus on Customer Value** — Always start with what your customer actually needs, not what you want to sell.

2. **Track Your Numbers** — Revenue, costs, customer acquisition cost, and lifetime value are your vital signs. Know them weekly.

3. **Build Systems Early** — Document everything so your business can run without you being in every decision.

4. **Invest in Relationships** — Your network is your net worth. Nurture supplier, customer, and peer relationships consistently.

5. **Stay Adaptable** — Markets change. Set quarterly reviews to pivot your strategy based on data, not just gut feel.

6. **Manage Cash Flow** — More businesses die from cash flow problems than from lack of profit. Invoice promptly and chase payments.

Would you like more specific advice on any of these areas?`,
};

const getAIResponse = (message) => {
  const lower = message.toLowerCase();
  if (lower.includes('sales') || lower.includes('revenue') || lower.includes('convert')) return mockResponses.sales;
  if (lower.includes('market') || lower.includes('advertis') || lower.includes('promot') || lower.includes('brand')) return mockResponses.marketing;
  if (lower.includes('product') || lower.includes('efficien') || lower.includes('time') || lower.includes('manag')) return mockResponses.productivity;
  return mockResponses.default;
};

exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    // Try OpenAI if API key available
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here') {
      try {
        const fetch = require('node-fetch');
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are a helpful business consultant AI. Give practical, actionable business advice. Format your responses with clear sections using markdown.'
              },
              { role: 'user', content: message }
            ],
            max_tokens: 500,
          }),
        });
        const data = await response.json();
        if (data.choices && data.choices[0]) {
          return res.json({ response: data.choices[0].message.content, source: 'openai' });
        }
      } catch (openaiErr) {
        console.log('OpenAI failed, using mock:', openaiErr.message);
      }
    }

    // Fallback to mock
    const response = getAIResponse(message);
    res.json({ response, source: 'mock' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
