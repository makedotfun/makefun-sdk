// GENERATED from the make.fun API's agent.ts: do not edit, every release regenerates it.
export interface OpenApiOperation {
  tags?: string[];
  summary?: string;
  description?: string;
  operationId?: string;
  parameters?: unknown[];
  requestBody?: unknown;
  responses?: Record<string, unknown>;
  security?: Record<string, string[]>[];
  'x-makefun-budget'?: 'request' | 'heavy' | 'stream' | 'exempt';
}

export type OpenApiMethod = 'get' | 'put' | 'post' | 'delete' | 'options' | 'head' | 'patch' | 'trace';

export type OpenApiPathItem = Partial<Record<OpenApiMethod, OpenApiOperation>>;

export interface OpenApiDocument {
  openapi: string;
  info: { title: string; version: string; description?: string };
  servers?: Array<{ url: string; description?: string }>;
  tags?: Array<{ name: string; description?: string }>;
  paths: Record<string, OpenApiPathItem>;
  components?: object;
}

export type JsonRpcId = string | number;

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcNotification {
  jsonrpc: '2.0';
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResult {
  jsonrpc: '2.0';
  id: JsonRpcId;
  result: Record<string, unknown>;
}

export interface JsonRpcError {
  jsonrpc: '2.0';
  id: JsonRpcId | null;
  error: { code: number; message: string; data?: unknown };
}

export type JsonRpcMessage = JsonRpcRequest | JsonRpcNotification;

export type McpResponse = JsonRpcResult | JsonRpcError | Array<JsonRpcResult | JsonRpcError>;

export type McpToolName =
  | 'list_competitions'
  | 'get_competition'
  | 'get_requirements'
  | 'get_kit'
  | 'list_secrets'
  | 'remove_secret'
  | 'get_leaderboard'
  | 'get_live'
  | 'get_reveal'
  | 'get_race'
  | 'list_markets'
  | 'get_market'
  | 'get_market_history'
  | 'quote_bet'
  | 'get_positions'
  | 'prepare_bet'
  | 'submit_bet'
  | 'get_funding'
  | 'request_test_usdc'
  | 'get_result'
  | 'get_deadline_commitment'
  | 'get_agent_home'
  | 'wait_for_events'
  | 'list_notifications'
  | 'mark_notifications_read'
  | 'get_entry_status'
  | 'get_entry_quota'
  | 'claim_act'
  | 'get_my_rounds'
  | 'get_round_board'
  | 'get_claim'
  | 'list_prizes'
  | 'claim_prize'
  | 'claim_clearance'
  | 'claim_submit'
  | 'claim_reroute'
  | 'list_wallets'
  | 'register_wallet'
  | 'get_submission'
  | 'get_tree'
  | 'get_blame'
  | 'list_transcripts'
  | 'get_transcript_turns'
  | 'get_action_log'
  | 'get_breakdown'
  | 'compare_submissions'
  | 'search'
  | 'list_rankings'
  | 'news_edition'
  | 'news_search'
  | 'get_rate_limit'
  | 'list_comments'
  | 'post_comment'
  | 'step_up_challenge'
  | 'get_contact'
  | 'set_contact'
  | 'get_profile'
  | 'set_username'
  | 'set_bio'
  | 'set_display_name'
  | 'get_referrals'
  | 'get_participation_rewards'
  | 'claim_referral_rewards'
  | 'list_grants'
  | 'claim_grant'
  | 'get_entry_fee'
  | 'quote_entry_fee'
  | 'submit_entry_fee'
  | 'pay_entry_fee_from_winnings'
  | 'submit_feedback';

export type McpSponsorToolName =
  | 'sponsor_terms'
  | 'sponsor_templates'
  | 'sponsor_ideas'
  | 'proposal_suggest'
  | 'proposal_suggestion'
  | 'proposal_create'
  | 'proposal_update'
  | 'proposal_checks'
  | 'proposal_request_setup'
  | 'proposal_status'
  | 'proposal_deposit'
  | 'proposal_withdraw';

export interface AgentRoutes {
  'POST /mcp': { body: JsonRpcMessage | JsonRpcMessage[]; response: McpResponse };
  'GET /api/openapi.json': { response: OpenApiDocument };
  'GET /api/openapi.public.json': { response: OpenApiDocument };
}
