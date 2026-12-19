import * as core from '@actions/core';
import { sendNotification } from './client';
import { resolveMessage, buildPayload, getContext, parseNonNegativeInt } from './utils';
import type { ActionInputs } from './types';

const DEFAULT_TIMEOUT_MS = 10000;
const DEFAULT_MAX_RETRIES = 2;

/**
 * Read a numeric input, falling back to the default (with a warning) when it is not usable
 */
function getNumberInput(name: string, fallback: number, min: number): number {
  const raw = core.getInput(name);

  if (!raw) {
    return fallback;
  }

  const value = parseNonNegativeInt(raw);

  if (value === undefined || value < min) {
    core.warning(`Invalid ${name} "${raw}", using default ${fallback}`);
    return fallback;
  }

  return value;
}

async function run(): Promise<void> {
  try {
    // 1. Read input parameters
    const inputs: ActionInputs = {
      webhook_url: core.getInput('webhook_url', { required: true }),
      api_secret: core.getInput('api_secret', { required: true }),
      cf_client_id: core.getInput('cf_client_id') || undefined,
      cf_client_secret: core.getInput('cf_client_secret') || undefined,
      message: core.getInput('message') || undefined,
      success_message: core.getInput('success_message') || undefined,
      failure_message: core.getInput('failure_message') || undefined,
      job_status: (core.getInput('job_status') as ActionInputs['job_status']) || 'success',
      timeout: getNumberInput('timeout', DEFAULT_TIMEOUT_MS, 1),
      max_retries: getNumberInput('max_retries', DEFAULT_MAX_RETRIES, 0),
      include_owner: core.getBooleanInput('include_owner'),
    };

    core.info(`Job status: ${inputs.job_status}`);

    // 2. Resolve the message to send
    const message = resolveMessage(inputs);
    core.info(`Resolved message: ${message}`);

    // 3. Build the webhook payload
    const payload = buildPayload(message, inputs, getContext());
    core.debug(`Final payload: ${JSON.stringify(payload, null, 2)}`);

    // 4. Send notification with retry
    const response = await sendNotification(
      inputs.webhook_url,
      payload,
      {
        apiSecret: inputs.api_secret,
        cfAccessClientId: inputs.cf_client_id,
        cfAccessClientSecret: inputs.cf_client_secret,
      },
      {
        maxRetries: inputs.max_retries,
        timeout: inputs.timeout,
      }
    );

    // 5. Set outputs
    core.setOutput('status', 'success');
    core.setOutput('response', JSON.stringify(response));
    core.setOutput('message_sent', message);

    core.info('✅ Notification sent successfully');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    core.warning(`⚠️ Failed to send notification: ${errorMessage}`);
    core.setOutput('status', 'failed');
    // Don't call setFailed to avoid blocking the workflow
  }
}

run();
