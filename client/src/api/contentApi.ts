import axios from "axios";
import type { PortfolioContent } from "../types/content";
import { getApiBase } from "./config";
import { getAdminToken } from "../utils/contentStore";

function authHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchPublishedContent(): Promise<PortfolioContent> {
  const response = await axios.get(`${getApiBase()}/content`);
  return response.data.content as PortfolioContent;
}

export async function publishContent(content: PortfolioContent): Promise<PortfolioContent> {
  const response = await axios.put(`${getApiBase()}/content`, { content }, { headers: authHeaders() });
  return response.data.content as PortfolioContent;
}

export async function resetPublishedContent(): Promise<PortfolioContent> {
  const response = await axios.post(`${getApiBase()}/content/reset`, {}, { headers: authHeaders() });
  return response.data.content as PortfolioContent;
}