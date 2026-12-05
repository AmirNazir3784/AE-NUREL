// Google sign-in (OAuth): the provider is conditional on BOTH hPanel
// env vars, and the "Continue with Google" button only renders when
// the server says Google is enabled. No existing email/password or
// OTP behaviour is changed by this file.
import './helpers/auth-dom.mjs';
import { it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
const { authOptions } = await import('../server/membership/auth.mjs');
const { AccessForm } = await import('../src/features/membership/access-form.tsx');

const SECRET = 'test-secret-that-is-long-enough-0123456789abcdef';
function configWith(env) {
  return { origin: 'http://localhost:3000', local: true, ownerOnly: false, secret: SECRET, env };
}

it('leaves Google out of the auth options when either credential is missing', () => {
  assert.equal(authOptions({}, configWith({}), null).socialProviders, undefined);
  assert.equal(authOptions({}, configWith({ GOOGLE_CLIENT_ID: 'id.apps.googleusercontent.com' }), null).socialProviders, undefined);
  assert.equal(authOptions({}, configWith({ GOOGLE_CLIENT_SECRET: 'secret' }), null).socialProviders, undefined);
  assert.equal(authOptions({}, configWith({ GOOGLE_CLIENT_ID: '   ', GOOGLE_CLIENT_SECRET: 'secret' }), null).socialProviders, undefined);
  assert.equal(authOptions({}, configWith({ GOOGLE_CLIENT_ID: 'id.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: '   ' }), null).socialProviders, undefined);
});

it('includes the Google provider only when both credentials are set', () => {
  const options = authOptions({}, configWith({ GOOGLE_CLIENT_ID: 'id.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'secret' }), null);
  assert.deepEqual(options.socialProviders, { google: { clientId: 'id.apps.googleusercontent.com', clientSecret: 'secret' } });
  // Every other option is untouched by the Google change.
  assert.equal(options.appName, 'AENural');
  assert.equal(options.emailAndPassword.enabled, true);
});

function renderForm(props) {
  const dom = new JSDOM(renderToStaticMarkup(React.createElement(AccessForm, props)));
  const html = dom.window.document.body.innerHTML;
  dom.window.close();
  return html;
}

it('does not render the Google button by default (googleEnabled false)', () => {
  for (const view of ['login', 'signup', 'recovery']) {
    assert.doesNotMatch(renderForm({ view, product: 'source-window', connected: true }), /Continue with Google/);
  }
});

it('renders the Google button on login and signup only when enabled and connected', () => {
  assert.match(renderForm({ view: 'login', product: 'source-window', connected: true, googleEnabled: true }), /Continue with Google/);
  assert.match(renderForm({ view: 'signup', product: 'source-window', connected: true, googleEnabled: true }), /Continue with Google/);
  assert.doesNotMatch(renderForm({ view: 'recovery', connected: true, googleEnabled: true }), /Continue with Google/);
});

it('hides the Google button when disconnected or in owner-only mode', () => {
  assert.doesNotMatch(renderForm({ view: 'login', connected: false, googleEnabled: true }), /Continue with Google/);
  assert.doesNotMatch(renderForm({ view: 'login', connected: true, ownerOnly: true, googleEnabled: true }), /Continue with Google/);
});

it('renders the official Google G logo with the button', () => {
  const html = renderForm({ view: 'login', connected: true, googleEnabled: true });
  assert.match(html, /Continue with Google/);
  assert.match(html, /#FFC107/);
  assert.match(html, /#1976D2/);
});
