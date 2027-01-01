// Static sample data. Each function is the only place that knows where a
// screen's data comes from: replace its body with the API call when it exists.
import accounts from '@/data/accounts.json';
import ai from '@/data/ai.json';
import channels from '@/data/channels.json';
import datasets from '@/data/datasets.json';
import errors from '@/data/errors.json';
import metrics from '@/data/metrics.json';
import runs from '@/data/runs.json';
import tickets from '@/data/tickets.json';
import type * as T from './types';

export async function getAccounts(): Promise<T.AccountsData> {
  return accounts as T.AccountsData;
}

export async function getMetrics(): Promise<T.MetricsData> {
  return metrics as T.MetricsData;
}

export async function getChannels(): Promise<T.Channel[]> {
  return channels as T.Channel[];
}

export async function getAiStats(): Promise<T.AiData> {
  return ai as T.AiData;
}

export async function getErrors(): Promise<T.ErrorsData> {
  return errors as T.ErrorsData;
}

export async function getTickets(): Promise<T.Ticket[]> {
  return tickets as T.Ticket[];
}

export async function getDatasets(): Promise<T.Dataset[]> {
  return datasets as T.Dataset[];
}

export async function getRuns(): Promise<T.RunsData> {
  return runs as T.RunsData;
}
