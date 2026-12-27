import { 
    Project, StrategyBrief, Suggestion, SwotAnalysis, DashboardInsights, GoogleUpdate,
    Persona, CompetitiveAnalysis, KeywordStrategyResult, HtmlComponent, Customization,
    InferredBehaviorProfile, BehavioralIntelligencePlan, SeoAuditResult, GeneratedContentResult,
    PostGenerationResult, ContentOpportunity, EmailCampaign, Email, CampaignTask,
    KeywordCluster, SeoIssue, KeywordInfo, Insight, CompetitorComparisonResult,
    ZeroClickResult, VisualAsset, GeneratedImage, EditedImage, GeneratedVideo,
    FoundationSuggestions
} from '../types';

export type StrategicComponentPayload = 
    | { strategy: 'keyword'; data: KeywordCluster } 
    | { strategy: 'seo'; data: SeoIssue } 
    | { strategy: 'persona'; data: Persona };

async function callServerApi<T>(functionName: string, ...args: any[]): Promise<T> {
    throw new Error('Agent mode: use Ollie CLI briefs (Agent Briefs module). No Gemini key/spend.'); const response = await fetch('/api/ollie/disabled', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ functionName, args }),
    });
    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const msg = errData?.error?.message || errData.error || `Server API error calling ${functionName}`;
        throw new Error(msg);
    }
    const data = await response.json();
    return data.result as T;
}

export const refreshProjectSuggestions = (project: Project) => 
    callServerApi<FoundationSuggestions>('refreshProjectSuggestions', project);

export const suggestTargetAudience = (project: Project) => 
    callServerApi<Suggestion[]>('suggestTargetAudience', project);

export const suggestObjective = (project: Project) => 
    callServerApi<Suggestion[]>('suggestObjective', project);

export const suggestCampaignObjectives = (project: Project) => 
    callServerApi<Suggestion[]>('suggestCampaignObjectives', project);

export const suggestPersonaGoals = (project: Project, role: string) => 
    callServerApi<Suggestion[]>('suggestPersonaGoals', project, role);

export const suggestPersonaPainPoints = (project: Project, role: string, goals: string) => 
    callServerApi<Suggestion[]>('suggestPersonaPainPoints', project, role, goals);

export const generateSwotAnalysis = (project: Project) => 
    callServerApi<SwotAnalysis>('generateSwotAnalysis', project);

export const getDashboardInsights = (project: Project) => 
    callServerApi<DashboardInsights>('getDashboardInsights', project);

export const getGoogleSearchUpdates = (project: Project) => 
    callServerApi<GoogleUpdate[]>('getGoogleSearchUpdates', project);

export const generatePersonaBatch = (project: Project, criteria: any, count: number) => 
    callServerApi<Persona[]>('generatePersonaBatch', project, criteria, count);

export const createPersonaWithCxMap = (project: Project, criteria: any) => 
    callServerApi<Persona>('createPersonaWithCxMap', project, criteria);

export const analyzeCompetitor = (project: Project, url: string) => 
    callServerApi<CompetitiveAnalysis>('analyzeCompetitor', project, url);

export const suggestCompetitors = (project: Project) => 
    callServerApi<{url: string, reason: string}[]>('suggestCompetitors', project);

export const compareCompetitors = (project: Project, c1: CompetitiveAnalysis, c2: CompetitiveAnalysis) => 
    callServerApi<CompetitorComparisonResult>('compareCompetitors', project, c1, c2);

export const getKeywordDetails = (project: Project, keyword: string) => 
    callServerApi<KeywordInfo>('getKeywordDetails', project, keyword);

export const generateHtmlSection = (project: Project, description: string, inspiration?: any) => 
    callServerApi<HtmlComponent>('generateHtmlSection', project, description, inspiration);

export const generateWireframe = (project: Project, description: string) => 
    callServerApi<HtmlComponent>('generateWireframe', project, description);

export const generateStrategicHtmlSection = (project: Project, payload: StrategicComponentPayload) => 
    callServerApi<HtmlComponent>('generateStrategicHtmlSection', project, payload);

export const refineHtmlSection = (project: Project, htmlCode: string, instruction: string) => 
    callServerApi<HtmlComponent>('refineHtmlSection', project, htmlCode, instruction);

export const generateStyleVariations = (project: Project, component: HtmlComponent) => 
    callServerApi<HtmlComponent[]>('generateStyleVariations', project, component);

export const designWireframe = (project: Project, htmlCode: string) => 
    callServerApi<HtmlComponent>('designWireframe', project, htmlCode);

export const keywordStrategy = (project: Project, topic: string) => 
    callServerApi<KeywordStrategyResult>('keywordStrategy', project, topic);

export const generateKeywordStrategyForPersona = (project: Project, persona: Persona) => 
    callServerApi<KeywordStrategyResult>('generateKeywordStrategyForPersona', project, persona);

export const generateStrategyBrief = (project: Project, campaignGoal: string, personaId?: string) => 
    callServerApi<Omit<StrategyBrief, 'id'>>('generateStrategyBrief', project, campaignGoal, personaId);

export const analyzePersonaTouchpoints = (project: Project, persona: Persona) => 
    callServerApi<InferredBehaviorProfile[]>('analyzePersonaTouchpoints', project, persona);

export const generateBehavioralIntelligencePlan = (project: Project, persona: Persona, profile: InferredBehaviorProfile) => 
    callServerApi<Omit<BehavioralIntelligencePlan, 'id' | 'personaId'>>('generateBehavioralIntelligencePlan', project, persona, profile);

export const seoAudit = (project: Project, url: string) => 
    callServerApi<SeoAuditResult>('seoAudit', project, url);

export const suggestPersonalizationForSeo = (project: Project, issues: SeoIssue[]) => 
    callServerApi<any>('suggestPersonalizationForSeo', project, issues);

export const generateContentOpportunities = (project: Project) => 
    callServerApi<ContentOpportunity[]>('generateContentOpportunities', project);

export const generatePost = (project: Project, topic: string) => 
    callServerApi<PostGenerationResult>('generatePost', project, topic);

export const generateComments = (project: Project, topic: string) => 
    callServerApi<string[]>('generateComments', project, topic);

export const zeroClick = (project: Project, topic: string) => 
    callServerApi<ZeroClickResult>('zeroClick', project, topic);

export const generateArticleComponent = (project: Project, topic: string) => 
    callServerApi<HtmlComponent>('generateArticleComponent', project, topic);

export const refinePost = (project: Project, original: PostGenerationResult, prompt: string) => 
    callServerApi<PostGenerationResult>('refinePost', project, original, prompt);

export const generateEmailCampaign = (project: Project, goal: string, persona: Persona, count: number) => 
    callServerApi<Email[]>('generateEmailCampaign', project, goal, persona, count);

export const generateImage = (prompt: string) => 
    callServerApi<string>('generateImage', prompt);

export const editImage = (base64Image: string, mimeType: string, prompt: string) => 
    callServerApi<string>('editImage', base64Image, mimeType, prompt);

export const generateVideo = (prompt: string, imageBase64: string, mimeType: string, aspectRatio: '16:9' | '9:16') => 
    callServerApi<string>('generateVideo', prompt, imageBase64, mimeType, aspectRatio);
