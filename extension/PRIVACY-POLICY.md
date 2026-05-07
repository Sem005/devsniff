# DevSniff Privacy Policy

Last updated: 2026-05-07

## Overview

DevSniff is a Chrome DevTools extension designed to help developers inspect API requests and generate reusable code snippets from network traffic visible in Chrome DevTools.

## What the extension accesses

When the DevTools panel is open, DevSniff can process network request information from the currently inspected page, including:

- request URLs
- HTTP methods
- status codes
- request headers
- response headers
- request payloads when available
- response bodies when available

Because DevSniff is a developer tool, the captured data may include technical or sensitive information depending on the website being inspected.

## How the data is used

DevSniff uses captured request data only to:

- display requests inside the DevTools panel
- filter and inspect captured API calls
- generate Fetch, Axios, and TypeScript snippets
- keep the current inspection session available while the browser session is active

## Storage

DevSniff stores captured session data locally in the browser session using `chrome.storage.session`.

This storage is used only to preserve the current DevTools workflow during the active browser session. The extension does not implement long-term cloud sync or account-based storage.

## Data sharing

DevSniff does not send captured request data to a remote server.

DevSniff does not sell user data.

DevSniff does not transfer captured request data to third parties for advertising, profiling, or analytics purposes.

## Data retention

Captured session data is retained only for the current browser session and may be cleared when the DevTools workflow ends or when the session is manually cleared.

## User responsibility

Because DevSniff is used on developer-controlled browsing sessions, users should avoid inspecting pages containing sensitive production secrets unless they understand the implications of viewing or copying that traffic locally.

## Changes

If DevSniff later adds telemetry, cloud storage, remote processing, or account features, this privacy policy must be updated before those changes are released.
