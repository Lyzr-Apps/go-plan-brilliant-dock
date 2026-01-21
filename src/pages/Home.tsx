import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  ArrowRight, ArrowLeft, Loader2, Send, Download, ChevronDown,
  DollarSign, TrendingUp, Users, Target, Zap, Calendar,
  CheckCircle, AlertCircle, Sparkles, BarChart, FileText
} from 'lucide-react'
import { callAIAgent, NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent IDs from workflow
const AGENT_IDS = {
  gtm_strategy_manager: "6970e50ad6d0dcaec11182f6",
  industry_analyst: "6970e488d6d0dcaec11182c3",
  channel_pricing_strategist: "6970e4a6d6d0dcaec11182d6",
  action_plan_generator: "6970e4c8d6d0dcaec11182e9"
}

// TypeScript interfaces based on actual test responses
interface ChannelRecommendation {
  channel_name: string
  channel_type: string
  priority: string
  rationale: string
  expected_cac: string
  expected_conversion_rate: string
}

interface MarketingTactic {
  tactics: string[]
  budget_allocation: string
  expected_roi?: string
}

interface MarketingMix {
  digital_marketing: MarketingTactic
  content_marketing: MarketingTactic
  partnerships: MarketingTactic
  traditional_marketing: MarketingTactic
}

interface PartnershipOpportunity {
  partner_type: string
  value_proposition: string
  examples: string[]
  implementation_effort: string
}

interface PricingTier {
  tier_name: string
  price_range: string
  target_segment: string
  features: string[]
}

interface PricingStrategy {
  pricing_model: string
  rationale: string
  tiers: PricingTier[]
  positioning: string
}

interface PromotionalStrategy {
  launch_promotions: string[]
  ongoing_tactics: string[]
  seasonal_opportunities: string[]
}

interface ChannelPricingResult {
  recommended_channels: ChannelRecommendation[]
  marketing_mix: MarketingMix
  partnership_opportunities: PartnershipOpportunity[]
  pricing_strategy: PricingStrategy
  promotional_strategy: PromotionalStrategy
  recommendations: string[]
}

interface Phase {
  phase_name: string
  duration: string
  start_date: string
  end_date: string
  objectives: string[]
  tasks: Array<{
    task_name: string
    description: string
    owner: string
    effort: string
    dependencies: string[]
    deliverables: string[]
  }>
  milestones: Array<{
    milestone_name: string
    success_criteria: string
    target_date: string
  }>
  kpis: Array<{
    kpi_name: string
    target_value: string
    measurement_method: string
  }>
}

interface ResourceRequirements {
  team: Array<{
    role: string
    fte: string
    key_responsibilities: string[]
  }>
  tools_and_systems: Array<{
    tool_name: string
    purpose: string
    estimated_cost: string
  }>
  budget_breakdown: Array<{
    category: string
    estimated_amount: string
    justification: string
  }>
  total_estimated_budget: string
}

interface ActionPlanResult {
  roadmap_overview: {
    total_duration: string
    phases: string[]
    critical_milestones: string[]
  }
  phases: Phase[]
  resource_requirements: ResourceRequirements
  risk_mitigation: Array<{
    risk: string
    probability: string
    impact: string
    mitigation_strategy: string
  }>
  success_metrics: {
    short_term: string[]
    medium_term: string[]
    long_term: string[]
  }
  recommendations: string[]
}

// Form data interface
interface FormData {
  // Step 1: Product Details
  productName: string
  productType: string
  productDescription: string

  // Step 2: Industry
  industry: string
  subIndustry: string

  // Step 3: Target Market
  businessModel: string
  targetGeography: string
  customerSegments: string

  // Step 4: Business Context
  businessStage: string
  budgetMin: number
  budgetMax: number
  timeline: string
  teamSize: string

  // Step 5: Competitive Landscape
  competitors: string
  differentiation: string
}

const INDUSTRIES = [
  "SaaS/Cloud Software", "Enterprise Software", "Mobile Apps", "E-commerce", "FinTech",
  "HealthTech", "EdTech", "MarTech", "DevOps/Infrastructure", "Cybersecurity",
  "AI/Machine Learning", "IoT", "Blockchain/Web3", "Gaming", "Media/Entertainment",
  "Telecommunications", "Manufacturing", "Automotive", "Aerospace", "Energy/Utilities",
  "Real Estate", "Construction", "Agriculture", "Food & Beverage", "Retail",
  "Fashion/Apparel", "Beauty/Cosmetics", "Sports/Fitness", "Travel/Hospitality", "Transportation/Logistics",
  "Healthcare/Medical Devices", "Pharmaceuticals", "Biotechnology", "Professional Services", "Legal Tech",
  "HR Tech", "Recruiting", "Consulting", "Financial Services", "Insurance",
  "Non-Profit", "Government/Public Sector", "Education", "Research", "Environmental/Sustainability",
  "Consumer Electronics", "Home/Garden", "Pet Care", "Arts/Crafts", "Other"
]

// Industry searchable component
function IndustrySelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [search, setSearch] = useState('')
  const filtered = INDUSTRIES.filter(ind =>
    ind.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-2">
      <Input
        placeholder="Search industries..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-2"
      />
      <ScrollArea className="h-48 border rounded-md">
        <div className="p-2 space-y-1">
          {filtered.map((industry) => (
            <button
              key={industry}
              onClick={() => {
                onChange(industry)
                setSearch('')
              }}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                value === industry
                  ? 'bg-teal-500 text-white'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              {industry}
            </button>
          ))}
        </div>
      </ScrollArea>
      {value && (
        <p className="text-sm text-gray-600">
          Selected: <span className="font-semibold text-teal-600">{value}</span>
        </p>
      )}
    </div>
  )
}

// Product type selector
function ProductTypeSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const types = [
    { id: 'software', label: 'Software/SaaS', icon: Zap },
    { id: 'hardware', label: 'Hardware', icon: Target },
    { id: 'service', label: 'Service', icon: Users },
    { id: 'hybrid', label: 'Hybrid', icon: Sparkles }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {types.map((type) => {
        const Icon = type.icon
        return (
          <button
            key={type.id}
            onClick={() => onChange(type.id)}
            className={`p-4 border-2 rounded-lg transition-all ${
              value === type.id
                ? 'border-teal-500 bg-teal-50 shadow-md'
                : 'border-gray-200 hover:border-teal-300 hover:shadow-sm'
            }`}
          >
            <Icon className={`h-8 w-8 mx-auto mb-2 ${
              value === type.id ? 'text-teal-600' : 'text-gray-400'
            }`} />
            <p className={`text-sm font-medium ${
              value === type.id ? 'text-teal-700' : 'text-gray-600'
            }`}>
              {type.label}
            </p>
          </button>
        )
      })}
    </div>
  )
}

// Timeline visualization component
function TimelineView({ phases }: { phases: Phase[] }) {
  return (
    <div className="space-y-4">
      {phases.map((phase, idx) => (
        <div key={idx} className="relative pl-8 pb-8 border-l-2 border-teal-300">
          <div className="absolute -left-3 top-0 w-6 h-6 bg-teal-500 rounded-full border-4 border-white" />
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="font-semibold text-gray-900">{phase.phase_name}</h4>
                <p className="text-sm text-gray-500">{phase.duration} • {phase.start_date} - {phase.end_date}</p>
              </div>
              <Badge variant="outline" className="text-xs">{phase.tasks.length} tasks</Badge>
            </div>

            <div className="mt-3 space-y-2">
              <p className="text-sm font-medium text-gray-700">Key Objectives:</p>
              <ul className="text-sm text-gray-600 space-y-1">
                {phase.objectives.slice(0, 3).map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {phase.milestones.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-sm font-medium text-gray-700 mb-1">Milestones:</p>
                {phase.milestones.map((m, i) => (
                  <div key={i} className="text-xs text-gray-600 flex items-center gap-2">
                    <Target className="h-3 w-3 text-teal-600" />
                    <span>{m.milestone_name} ({m.target_date})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

// Chat interface component
function ChatInterface({
  onSendMessage,
  loading
}: {
  onSendMessage: (msg: string) => void
  loading: boolean
}) {
  const [message, setMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])

  const handleSend = () => {
    if (!message.trim() || loading) return

    setChatHistory(prev => [...prev, { role: 'user', content: message }])
    onSendMessage(message)
    setMessage('')
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900">Ask Questions</h3>
        <p className="text-sm text-gray-500">Refine your strategy with follow-up questions</p>
      </div>

      <ScrollArea className="flex-1 border rounded-lg p-4 mb-4 bg-gray-50">
        {chatHistory.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <Sparkles className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Ask questions about your GTM strategy</p>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-teal-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="flex gap-2">
        <Input
          placeholder="Ask a question..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={loading}
        />
        <Button onClick={handleSend} disabled={loading || !message.trim()} size="icon">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    productName: '',
    productType: '',
    productDescription: '',
    industry: '',
    subIndustry: '',
    businessModel: '',
    targetGeography: '',
    customerSegments: '',
    businessStage: '',
    budgetMin: 50,
    budgetMax: 200,
    timeline: '',
    teamSize: '',
    competitors: '',
    differentiation: ''
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showStrategy, setShowStrategy] = useState(false)

  // Strategy responses
  const [channelPricingResponse, setChannelPricingResponse] = useState<NormalizedAgentResponse | null>(null)
  const [actionPlanResponse, setActionPlanResponse] = useState<NormalizedAgentResponse | null>(null)

  const totalSteps = 5
  const progress = (currentStep / totalSteps) * 100

  const updateFormData = (updates: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...updates }))
  }

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const generateStrategy = async () => {
    setLoading(true)
    setError(null)

    try {
      // Build comprehensive message for the agents
      const message = `Generate GTM strategy for ${formData.productName}, a ${formData.productType} product in the ${formData.industry} industry.

Product Description: ${formData.productDescription}

Target Market: ${formData.businessModel} targeting ${formData.customerSegments} in ${formData.targetGeography}

Business Context:
- Stage: ${formData.businessStage}
- Budget: $${formData.budgetMin}K - $${formData.budgetMax}K
- Timeline: ${formData.timeline}
- Team Size: ${formData.teamSize}

Competitive Landscape:
- Competitors: ${formData.competitors}
- Differentiation: ${formData.differentiation}

Please provide a comprehensive GTM strategy including channel recommendations, pricing strategy, and implementation roadmap.`

      // Call Channel & Pricing Strategist Agent
      const channelResult = await callAIAgent(message, AGENT_IDS.channel_pricing_strategist)

      if (!channelResult.success) {
        throw new Error(channelResult.error || 'Failed to generate channel and pricing strategy')
      }

      setChannelPricingResponse(channelResult.response)

      // Call Action Plan Generator Agent
      const actionPlanMessage = `Generate a ${formData.timeline} phased action plan for launching ${formData.productName} with $${formData.budgetMin}K-$${formData.budgetMax}K budget and team of ${formData.teamSize} people. Include tasks, milestones, KPIs, and resource requirements.`

      const actionResult = await callAIAgent(actionPlanMessage, AGENT_IDS.action_plan_generator)

      if (!actionResult.success) {
        throw new Error(actionResult.error || 'Failed to generate action plan')
      }

      setActionPlanResponse(actionResult.response)
      setShowStrategy(true)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleChatMessage = async (message: string) => {
    // Handle follow-up questions using the GTM Strategy Manager
    try {
      await callAIAgent(message, AGENT_IDS.gtm_strategy_manager)
      // In a real implementation, you'd update the chat history with the response
    } catch (err) {
      console.error('Chat error:', err)
    }
  }

  const exportToPDF = () => {
    // In a real implementation, this would generate a PDF
    alert('PDF export functionality would be implemented here')
  }

  // Render wizard steps
  if (!showStrategy) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-3">GTM Navigator</h1>
            <p className="text-gray-300 text-lg">Build your go-to-market strategy in minutes</p>
          </div>

          {/* Progress indicator */}
          <div className="max-w-3xl mx-auto mb-8">
            <div className="flex justify-between mb-2">
              {[1, 2, 3, 4, 5].map((step) => (
                <div
                  key={step}
                  className={`flex items-center ${step < 5 ? 'flex-1' : ''}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      step <= currentStep
                        ? 'bg-teal-500 text-white'
                        : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    {step}
                  </div>
                  {step < 5 && (
                    <div
                      className={`h-1 flex-1 mx-2 ${
                        step < currentStep ? 'bg-teal-500' : 'bg-gray-700'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>Product</span>
              <span>Industry</span>
              <span>Market</span>
              <span>Business</span>
              <span>Competition</span>
            </div>
            <Progress value={progress} className="h-2 mt-4" />
          </div>

          {/* Main wizard card */}
          <Card className="max-w-3xl mx-auto bg-white/95 backdrop-blur shadow-2xl">
            <CardHeader>
              <CardTitle className="text-2xl text-gray-900">
                {currentStep === 1 && 'Product Details'}
                {currentStep === 2 && 'Industry & Market'}
                {currentStep === 3 && 'Target Market'}
                {currentStep === 4 && 'Business Context'}
                {currentStep === 5 && 'Competitive Landscape'}
              </CardTitle>
              <CardDescription>
                {currentStep === 1 && 'Tell us about your product'}
                {currentStep === 2 && 'Select your industry and sub-category'}
                {currentStep === 3 && 'Define your target market and customer segments'}
                {currentStep === 4 && 'Provide context about your business stage and resources'}
                {currentStep === 5 && 'Help us understand your competitive position'}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Step 1: Product Details */}
              {currentStep === 1 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      placeholder="e.g., CloudSync Pro"
                      value={formData.productName}
                      onChange={(e) => updateFormData({ productName: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Product Type</Label>
                    <ProductTypeSelector
                      value={formData.productType}
                      onChange={(value) => updateFormData({ productType: value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="productDescription">Product Description</Label>
                    <Textarea
                      id="productDescription"
                      placeholder="Describe what your product does and the main problem it solves..."
                      rows={5}
                      value={formData.productDescription}
                      onChange={(e) => updateFormData({ productDescription: e.target.value })}
                    />
                  </div>
                </>
              )}

              {/* Step 2: Industry */}
              {currentStep === 2 && (
                <>
                  <div className="space-y-2">
                    <Label>Industry</Label>
                    <IndustrySelect
                      value={formData.industry}
                      onChange={(value) => updateFormData({ industry: value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subIndustry">Sub-Industry / Niche (Optional)</Label>
                    <Input
                      id="subIndustry"
                      placeholder="e.g., Data Integration for Mid-Market"
                      value={formData.subIndustry}
                      onChange={(e) => updateFormData({ subIndustry: e.target.value })}
                    />
                  </div>
                </>
              )}

              {/* Step 3: Target Market */}
              {currentStep === 3 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="businessModel">Business Model</Label>
                    <Select
                      value={formData.businessModel}
                      onValueChange={(value) => updateFormData({ businessModel: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="B2B">B2B (Business to Business)</SelectItem>
                        <SelectItem value="B2C">B2C (Business to Consumer)</SelectItem>
                        <SelectItem value="B2B2C">B2B2C (Business to Business to Consumer)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="targetGeography">Target Geography</Label>
                    <Input
                      id="targetGeography"
                      placeholder="e.g., North America, Global, APAC"
                      value={formData.targetGeography}
                      onChange={(e) => updateFormData({ targetGeography: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customerSegments">Customer Segments</Label>
                    <Textarea
                      id="customerSegments"
                      placeholder="Describe your ideal customer profile(s)..."
                      rows={4}
                      value={formData.customerSegments}
                      onChange={(e) => updateFormData({ customerSegments: e.target.value })}
                    />
                  </div>
                </>
              )}

              {/* Step 4: Business Context */}
              {currentStep === 4 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="businessStage">Business Stage</Label>
                    <Select
                      value={formData.businessStage}
                      onValueChange={(value) => updateFormData({ businessStage: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select stage" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pre-launch">Pre-launch / Idea</SelectItem>
                        <SelectItem value="MVP">MVP / Beta</SelectItem>
                        <SelectItem value="Early-stage">Early-stage / Launched</SelectItem>
                        <SelectItem value="Growth">Growth Stage</SelectItem>
                        <SelectItem value="Mature">Mature / Scaling</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Budget Range (in thousands)</Label>
                    <div className="pt-2 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Min: ${formData.budgetMin}K</span>
                        <span className="text-sm text-gray-600">Max: ${formData.budgetMax}K</span>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-gray-500">Minimum Budget</Label>
                        <Slider
                          value={[formData.budgetMin]}
                          onValueChange={(value) => updateFormData({ budgetMin: value[0] })}
                          min={10}
                          max={500}
                          step={10}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-gray-500">Maximum Budget</Label>
                        <Slider
                          value={[formData.budgetMax]}
                          onValueChange={(value) => updateFormData({ budgetMax: value[0] })}
                          min={formData.budgetMin}
                          max={1000}
                          step={10}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timeline">Timeline</Label>
                    <Select
                      value={formData.timeline}
                      onValueChange={(value) => updateFormData({ timeline: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select timeline" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3-month">3 months</SelectItem>
                        <SelectItem value="6-month">6 months</SelectItem>
                        <SelectItem value="12-month">12 months</SelectItem>
                        <SelectItem value="18-month">18+ months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="teamSize">Team Size</Label>
                    <Select
                      value={formData.teamSize}
                      onValueChange={(value) => updateFormData({ teamSize: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-3">1-3 people</SelectItem>
                        <SelectItem value="4-10">4-10 people</SelectItem>
                        <SelectItem value="11-25">11-25 people</SelectItem>
                        <SelectItem value="26-50">26-50 people</SelectItem>
                        <SelectItem value="50+">50+ people</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {/* Step 5: Competitive Landscape */}
              {currentStep === 5 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="competitors">Main Competitors</Label>
                    <Textarea
                      id="competitors"
                      placeholder="List your main competitors (e.g., Zapier, MuleSoft, Integromat)"
                      rows={3}
                      value={formData.competitors}
                      onChange={(e) => updateFormData({ competitors: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="differentiation">Your Differentiation</Label>
                    <Textarea
                      id="differentiation"
                      placeholder="What makes your product unique? How do you differentiate from competitors?"
                      rows={5}
                      value={formData.differentiation}
                      onChange={(e) => updateFormData({ differentiation: e.target.value })}
                    />
                  </div>
                </>
              )}

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-900">Error generating strategy</p>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex justify-between">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1 || loading}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button onClick={nextStep}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={generateStrategy}
                  disabled={loading || !formData.productName || !formData.industry}
                  className="bg-teal-600 hover:bg-teal-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating Strategy...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate GTM Strategy
                    </>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  // Strategy Dashboard View
  const channelPricingResult = channelPricingResponse?.result as ChannelPricingResult | undefined
  const actionPlanResult = actionPlanResponse?.result as ActionPlanResult | undefined

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{formData.productName} GTM Strategy</h1>
              <p className="text-gray-300">{formData.industry} • {formData.businessModel}</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowStrategy(false)} className="bg-white text-gray-900">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Form
              </Button>
              <Button onClick={exportToPDF} className="bg-teal-600 hover:bg-teal-700">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content (70%) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Executive Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-teal-600" />
                  Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 leading-relaxed">
                    Your GTM strategy for <strong>{formData.productName}</strong> in the{' '}
                    <strong>{formData.industry}</strong> market. This comprehensive plan covers channel
                    strategy, pricing, marketing mix, and a phased implementation roadmap for a{' '}
                    <strong>{formData.timeline}</strong> launch with a budget of{' '}
                    <strong>${formData.budgetMin}K - ${formData.budgetMax}K</strong>.
                  </p>
                </div>

                {/* Key Metrics Overview */}
                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 bg-teal-50 rounded-lg">
                    <DollarSign className="h-6 w-6 text-teal-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">
                      ${formData.budgetMin}K-{formData.budgetMax}K
                    </p>
                    <p className="text-xs text-gray-600 mt-1">Total Budget</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Calendar className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{formData.timeline}</p>
                    <p className="text-xs text-gray-600 mt-1">Timeline</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Users className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{formData.teamSize}</p>
                    <p className="text-xs text-gray-600 mt-1">Team Size</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Main Strategy Sections */}
            <Accordion type="multiple" defaultValue={['channels', 'pricing', 'action-plan']} className="space-y-4">
              {/* Channel Strategy */}
              {channelPricingResult?.recommended_channels && (
                <AccordionItem value="channels" className="bg-white border rounded-lg px-6">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-teal-600" />
                      Channel Strategy & Marketing Mix
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-6 pt-4">
                    {/* Recommended Channels */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4">Recommended Channels</h4>
                      <div className="space-y-4">
                        {channelPricingResult.recommended_channels.map((channel, idx) => (
                          <div key={idx} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h5 className="font-semibold text-gray-900">{channel.channel_name}</h5>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {channel.channel_type}
                                  </Badge>
                                  <Badge
                                    className={`text-xs ${
                                      channel.priority === 'primary'
                                        ? 'bg-teal-100 text-teal-800'
                                        : channel.priority === 'secondary'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-gray-100 text-gray-800'
                                    }`}
                                  >
                                    {channel.priority}
                                  </Badge>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-semibold text-gray-900">{channel.expected_cac}</p>
                                <p className="text-xs text-gray-500">CAC</p>
                              </div>
                            </div>
                            <p className="text-sm text-gray-700 mt-3">{channel.rationale}</p>
                            <div className="mt-3 flex items-center gap-4 text-xs text-gray-600">
                              <span>Conversion Rate: {channel.expected_conversion_rate}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Marketing Mix */}
                    {channelPricingResult.marketing_mix && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-4">Marketing Mix & Budget Allocation</h4>
                        <Tabs defaultValue="digital" className="w-full">
                          <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="digital">Digital</TabsTrigger>
                            <TabsTrigger value="content">Content</TabsTrigger>
                            <TabsTrigger value="partnerships">Partners</TabsTrigger>
                            <TabsTrigger value="traditional">Traditional</TabsTrigger>
                          </TabsList>

                          <TabsContent value="digital" className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                              <span className="font-semibold text-gray-900">Budget Allocation</span>
                              <span className="text-teal-700 font-bold">
                                {channelPricingResult.marketing_mix.digital_marketing.budget_allocation}
                              </span>
                            </div>
                            {channelPricingResult.marketing_mix.digital_marketing.expected_roi && (
                              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                <span className="font-semibold text-gray-900">Expected ROI</span>
                                <span className="text-green-700 font-bold">
                                  {channelPricingResult.marketing_mix.digital_marketing.expected_roi}
                                </span>
                              </div>
                            )}
                            <ul className="space-y-2 mt-3">
                              {channelPricingResult.marketing_mix.digital_marketing.tactics.map((tactic, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                                  <span>{tactic}</span>
                                </li>
                              ))}
                            </ul>
                          </TabsContent>

                          <TabsContent value="content" className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                              <span className="font-semibold text-gray-900">Budget Allocation</span>
                              <span className="text-teal-700 font-bold">
                                {channelPricingResult.marketing_mix.content_marketing.budget_allocation}
                              </span>
                            </div>
                            <ul className="space-y-2 mt-3">
                              {channelPricingResult.marketing_mix.content_marketing.tactics.map((tactic, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                                  <span>{tactic}</span>
                                </li>
                              ))}
                            </ul>
                          </TabsContent>

                          <TabsContent value="partnerships" className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                              <span className="font-semibold text-gray-900">Budget Allocation</span>
                              <span className="text-teal-700 font-bold">
                                {channelPricingResult.marketing_mix.partnerships.budget_allocation}
                              </span>
                            </div>
                            <ul className="space-y-2 mt-3">
                              {channelPricingResult.marketing_mix.partnerships.tactics.map((tactic, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                                  <span>{tactic}</span>
                                </li>
                              ))}
                            </ul>
                          </TabsContent>

                          <TabsContent value="traditional" className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                              <span className="font-semibold text-gray-900">Budget Allocation</span>
                              <span className="text-teal-700 font-bold">
                                {channelPricingResult.marketing_mix.traditional_marketing.budget_allocation}
                              </span>
                            </div>
                            <ul className="space-y-2 mt-3">
                              {channelPricingResult.marketing_mix.traditional_marketing.tactics.map((tactic, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                                  <span>{tactic}</span>
                                </li>
                              ))}
                            </ul>
                          </TabsContent>
                        </Tabs>
                      </div>
                    )}

                    {/* Partnership Opportunities */}
                    {channelPricingResult.partnership_opportunities && channelPricingResult.partnership_opportunities.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-4">Partnership Opportunities</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {channelPricingResult.partnership_opportunities.map((partner, idx) => (
                            <div key={idx} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <h5 className="font-semibold text-gray-900">{partner.partner_type}</h5>
                                <Badge variant="outline" className="text-xs">
                                  {partner.implementation_effort}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-700 mb-3">{partner.value_proposition}</p>
                              <div className="flex flex-wrap gap-1">
                                {partner.examples.map((example, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    {example}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Pricing Strategy */}
              {channelPricingResult?.pricing_strategy && (
                <AccordionItem value="pricing" className="bg-white border rounded-lg px-6">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-teal-600" />
                      Pricing Strategy
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-6 pt-4">
                    <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Pricing Model</h4>
                      <p className="text-sm text-gray-700 mb-3">
                        {channelPricingResult.pricing_strategy.pricing_model}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>Rationale:</strong> {channelPricingResult.pricing_strategy.rationale}
                      </p>
                    </div>

                    {/* Pricing Tiers */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4">Pricing Tiers</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {channelPricingResult.pricing_strategy.tiers.map((tier, idx) => (
                          <div
                            key={idx}
                            className={`border-2 rounded-lg p-6 ${
                              idx === 1
                                ? 'border-teal-500 shadow-lg scale-105'
                                : 'border-gray-200'
                            }`}
                          >
                            <h5 className="font-bold text-xl text-gray-900 mb-2">{tier.tier_name}</h5>
                            <p className="text-2xl font-bold text-teal-600 mb-4">{tier.price_range}</p>
                            <p className="text-sm text-gray-600 mb-4">{tier.target_segment}</p>
                            <Separator className="mb-4" />
                            <ul className="space-y-2">
                              {tier.features.map((feature, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Promotional Strategy */}
                    {channelPricingResult.promotional_strategy && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-4">Promotional Strategy</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="border border-gray-200 rounded-lg p-4">
                            <h5 className="font-semibold text-gray-900 mb-3">Launch Promotions</h5>
                            <ul className="space-y-2">
                              {channelPricingResult.promotional_strategy.launch_promotions.map((promo, i) => (
                                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                  <Zap className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                  <span>{promo}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="border border-gray-200 rounded-lg p-4">
                            <h5 className="font-semibold text-gray-900 mb-3">Ongoing Tactics</h5>
                            <ul className="space-y-2">
                              {channelPricingResult.promotional_strategy.ongoing_tactics.map((tactic, i) => (
                                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                  <TrendingUp className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                  <span>{tactic}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="border border-gray-200 rounded-lg p-4">
                            <h5 className="font-semibold text-gray-900 mb-3">Seasonal Opportunities</h5>
                            <ul className="space-y-2">
                              {channelPricingResult.promotional_strategy.seasonal_opportunities.map((opp, i) => (
                                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                  <Calendar className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                                  <span>{opp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Action Plan & Timeline */}
              {actionPlanResult?.phases && (
                <AccordionItem value="action-plan" className="bg-white border rounded-lg px-6">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                      <BarChart className="h-5 w-5 text-teal-600" />
                      Phased Action Plan & Timeline
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-6 pt-4">
                    {/* Roadmap Overview */}
                    {actionPlanResult.roadmap_overview && (
                      <div className="bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200 rounded-lg p-6">
                        <h4 className="font-semibold text-gray-900 mb-4">Roadmap Overview</h4>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-600">Duration</p>
                            <p className="font-semibold text-gray-900">{actionPlanResult.roadmap_overview.total_duration}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Phases</p>
                            <p className="font-semibold text-gray-900">{actionPlanResult.roadmap_overview.phases.length}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Critical Milestones:</p>
                          <div className="flex flex-wrap gap-2">
                            {actionPlanResult.roadmap_overview.critical_milestones.map((milestone, i) => (
                              <Badge key={i} className="bg-teal-600 text-white">
                                {milestone}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Timeline Visualization */}
                    <TimelineView phases={actionPlanResult.phases} />

                    {/* Detailed Phase Breakdown */}
                    <Accordion type="single" collapsible className="space-y-2">
                      {actionPlanResult.phases.map((phase, idx) => (
                        <AccordionItem key={idx} value={`phase-${idx}`} className="border rounded-lg px-4">
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                              <span className="font-semibold text-gray-900">{phase.phase_name}</span>
                              <Badge variant="outline">{phase.duration}</Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="space-y-4 pt-4">
                            {/* Tasks */}
                            <div>
                              <h5 className="font-semibold text-gray-900 mb-3">Tasks</h5>
                              <div className="space-y-3">
                                {phase.tasks.map((task, i) => (
                                  <div key={i} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <h6 className="font-semibold text-gray-900">{task.task_name}</h6>
                                      <Badge variant="outline" className="text-xs">
                                        {task.effort}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-gray-700 mb-2">{task.description}</p>
                                    <div className="flex items-center gap-4 text-xs text-gray-600">
                                      <span><strong>Owner:</strong> {task.owner}</span>
                                      {task.deliverables.length > 0 && (
                                        <span><strong>Deliverables:</strong> {task.deliverables.join(', ')}</span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* KPIs */}
                            {phase.kpis.length > 0 && (
                              <div>
                                <h5 className="font-semibold text-gray-900 mb-3">Key Performance Indicators</h5>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {phase.kpis.map((kpi, i) => (
                                    <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                      <p className="font-semibold text-gray-900 text-sm">{kpi.kpi_name}</p>
                                      <p className="text-teal-700 font-bold text-lg">{kpi.target_value}</p>
                                      <p className="text-xs text-gray-600">{kpi.measurement_method}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Resource Requirements */}
              {actionPlanResult?.resource_requirements && (
                <AccordionItem value="resources" className="bg-white border rounded-lg px-6">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-teal-600" />
                      Resource Requirements
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-6 pt-4">
                    {/* Team */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4">Team Structure</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {actionPlanResult.resource_requirements.team.map((member, i) => (
                          <div key={i} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h5 className="font-semibold text-gray-900">{member.role}</h5>
                              <Badge>{member.fte} FTE</Badge>
                            </div>
                            <ul className="space-y-1">
                              {member.key_responsibilities.map((resp, j) => (
                                <li key={j} className="text-sm text-gray-700 flex items-start gap-2">
                                  <CheckCircle className="h-3 w-3 text-teal-500 mt-1 flex-shrink-0" />
                                  <span>{resp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Budget Breakdown */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4">Budget Breakdown</h4>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-lg text-gray-900">Total Estimated Budget</span>
                          <span className="text-2xl font-bold text-teal-600">
                            {actionPlanResult.resource_requirements.total_estimated_budget}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {actionPlanResult.resource_requirements.budget_breakdown.map((item, i) => (
                          <div key={i} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h5 className="font-semibold text-gray-900">{item.category}</h5>
                              <span className="font-bold text-teal-700">{item.estimated_amount}</span>
                            </div>
                            <p className="text-sm text-gray-600">{item.justification}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Success Metrics & KPIs */}
              {actionPlanResult?.success_metrics && (
                <AccordionItem value="metrics" className="bg-white border rounded-lg px-6">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-teal-600" />
                      Success Metrics & KPIs
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-900 mb-3">Short-term (0-3 months)</h5>
                        <ul className="space-y-2">
                          {actionPlanResult.success_metrics.short_term.map((metric, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{metric}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-gray-200 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-900 mb-3">Medium-term (3-6 months)</h5>
                        <ul className="space-y-2">
                          {actionPlanResult.success_metrics.medium_term.map((metric, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              <span>{metric}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-gray-200 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-900 mb-3">Long-term (6+ months)</h5>
                        <ul className="space-y-2">
                          {actionPlanResult.success_metrics.long_term.map((metric, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                              <span>{metric}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}

              {/* Key Recommendations */}
              {(channelPricingResult?.recommendations || actionPlanResult?.recommendations) && (
                <AccordionItem value="recommendations" className="bg-white border rounded-lg px-6">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-teal-600" />
                      Key Recommendations
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {channelPricingResult?.recommendations && (
                        <div className="border border-teal-200 bg-teal-50 rounded-lg p-4">
                          <h5 className="font-semibold text-teal-900 mb-3">Channel & Pricing</h5>
                          <ul className="space-y-2">
                            {channelPricingResult.recommendations.map((rec, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <Sparkles className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {actionPlanResult?.recommendations && (
                        <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
                          <h5 className="font-semibold text-blue-900 mb-3">Implementation</h5>
                          <ul className="space-y-2">
                            {actionPlanResult.recommendations.map((rec, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <Sparkles className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </div>

          {/* Sidebar (30%) */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardContent className="p-6 h-[600px]">
                <ChatInterface
                  onSendMessage={handleChatMessage}
                  loading={loading}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
