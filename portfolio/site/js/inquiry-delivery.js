const subjects = { project: 'Project inquiry', job: 'Job opportunity', other: 'Collaboration / other' };
const optionalFields = ['service', 'timeline', 'budget', 'reference', 'company', 'role', 'arrangement'];

export async function sendInquiry(input, { accessKey, fetchImpl = fetch, pageUrl = 'https://hboghdady.com/contact.html' } = {}) {
    if (!accessKey) throw Error('Online inquiries are not configured yet. Please use the E-Mail button.');
    if (!Object.hasOwn(subjects, input.type) || !input.name?.trim() || !input.message?.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email || '') || input.botcheck || input.website)
        throw Error('Please check your name, email and message.');
    const payload = {
        name: input.name.trim(), email: input.email.trim(), message: input.message.trim(),
        'Inquiry type': subjects[input.type],
        access_key: accessKey, replyto: input.email.trim(), subject: `hboghdady.com — ${subjects[input.type]}`,
        from_name: 'Haitham Boghdady Portfolio', source: pageUrl, botcheck: '',
    };
    for (const key of optionalFields) if (input[key]?.trim()) payload[key] = input[key].trim();
    const response = await fetchImpl('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(20000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true)
        throw Error('Your message could not be sent. Please try again or use the E-Mail button.');
}
