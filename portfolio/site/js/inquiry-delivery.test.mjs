import test from 'node:test';
import assert from 'node:assert/strict';
import { sendInquiry } from './inquiry-delivery.js';

const inquiry = { type: 'project', name: 'Test visitor', email: 'visitor@example.com', message: 'A test inquiry', service: 'Brand identity', website: '', botcheck: '' };
test('all inquiry types address replies to the visitor and preserve supplied details', async () => {
    for (const type of ['project', 'job', 'other']) {
        await sendInquiry({ ...inquiry, type, company: 'Test company', ccemail: 'unwanted@example.com' }, { accessKey: 'test-public-key', fetchImpl: async (url, options) => {
            assert.equal(url, 'https://api.web3forms.com/submit');
            const body = JSON.parse(options.body);
            assert.equal(body.replyto, inquiry.email);
            assert.equal(body.access_key, 'test-public-key');
            assert.equal(body.email, inquiry.email);
            assert.equal(body.message, inquiry.message);
            assert.equal(body.company, 'Test company');
            assert.equal(body.service, inquiry.service);
            assert.equal(body.ccemail, undefined);
            assert.match(body.subject, /^hboghdady.com/);
            return { ok: true, json: async () => ({ success: true }) };
        } });
    }
});
test('HTTP 200 provider errors are not reported as sent', async () => {
    for (const body of [{success:false}, {success:'true'}, null]) {
        await assert.rejects(sendInquiry(inquiry, { accessKey: 'test-public-key', fetchImpl: async () => ({ok:true,json:async()=>body}) }));
    }
});
test('HTTP errors, non-JSON responses and network failures stay retryable', async () => {
    for (const fetchImpl of [async()=>({ok:false,json:async()=>({success:true})}), async()=>({ok:true,json:async()=>{throw Error('Not JSON');}}), async()=>{throw Error('Network unavailable');}])
        await assert.rejects(sendInquiry(inquiry, {accessKey:'test-public-key',fetchImpl}));
});
test('invalid input and honeypots never send a request', async () => {
    for (const change of [{type:'invalid'}, {email:'invalid'}, {name:''}, {message:''}, {botcheck:'bot'}, {website:'bot'}]) {
        let sent = false;
        await assert.rejects(sendInquiry({...inquiry,...change}, {accessKey:'test-public-key',fetchImpl:async()=>{sent=true;}}));
        assert.equal(sent,false);
    }
});
test('missing access key fails without submitting', async () => {
    let sent=false;
    await assert.rejects(sendInquiry(inquiry,{fetchImpl:async()=>{sent=true;}}));
    assert.equal(sent,false);
});
