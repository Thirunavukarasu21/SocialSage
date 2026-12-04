"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import * as d3 from "d3"
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Bookmark, BrainCircuit,
  CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Command,
  Compass, Download, FileText, Hash, LayoutDashboard, LoaderCircle, Menu, MessageCircle,
  MoreHorizontal, Plus, Radio, Search, Send, Settings2, Share2, Sparkles, TrendingUp,
  Users, X, Zap,
} from "lucide-react"

type Metric = { label: string; value: number; display: string; delta: string; direction: "up" | "down"; icon: typeof Users; detail: string }
type ChatMessage = { role: "user" | "assistant"; content: string }

const initialMetrics: Metric[] = [
  { label: "Total members", value: 24836, display: "24,836", delta: "+12.8%", direction: "up", icon: Users, detail: "vs. previous 30 days" },
  { label: "Engagement rate", value: 68.4, display: "68.4%", delta: "+8.2%", direction: "up", icon: Activity, detail: "vs. previous 30 days" },
  { label: "Active conversations", value: 1842, display: "1,842", delta: "+4.6%", direction: "up", icon: MessageCircle, detail: "vs. previous 30 days" },
  { label: "Churn risk", value: 3.2, display: "3.2%", delta: "−1.4%", direction: "down", icon: TrendingUp, detail: "vs. previous 30 days" },
]
const trendValues: Record<string, number[]> = {
  "7 days": [34, 42, 38, 57, 48, 66, 62, 74, 68, 84, 76, 91, 86, 100],
  "30 days": [26, 32, 29, 45, 40, 48, 43, 63, 52, 58, 70, 63, 72, 67, 84, 76, 80, 74, 92, 86, 94, 80, 98, 91, 100, 89, 96, 86, 93, 100],
  "90 days": [22, 28, 25, 31, 38, 34, 45, 41, 37, 51, 46, 59, 53, 64, 58, 70, 66, 73, 68, 81, 76, 86, 80, 91, 84, 100],
}
const initialMessages: ChatMessage[] = [
  { role: "assistant", content: "Hey Alex — I’ve been looking at your community. Engagement is up 8.2% this month, with #design-systems leading the conversation. What would you like to dig into?" },
]
const communities = [
  { name: "Design systems", tag: "#design-systems", members: "8.2k", growth: "+18%", color: "sage" },
  { name: "Product makers", tag: "#product-makers", members: "6.1k", growth: "+12%", color: "mint" },
  { name: "Research club", tag: "#research-club", members: "4.8k", growth: "+9%", color: "lavender" },
]
const activities = [
  { title: "Design systems", subtitle: "A new thread is gaining momentum", time: "2m ago", icon: Hash },
  { title: "Maya Chen", subtitle: "Shared a resource in Product makers", time: "18m ago", icon: Plus },
  { title: "Weekly welcome", subtitle: "32 new members introduced themselves", time: "42m ago", icon: Users },
]

const spring = { type: "spring" as const, stiffness: 260, damping: 24 }
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.075, delayChildren: 0.08 } } }
const reveal = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: spring } }

function AnimatedButton({ children, className = "", onClick, label }: { children: React.ReactNode; className?: string; onClick?: () => void; label?: string }) {
  return <motion.button type="button" aria-label={label} onClick={onClick} whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.96 }} transition={spring} className={className}>{children}</motion.button>
}

function Sidebar({ active, onChange, open, setOpen }: { active: string; onChange: (section: string) => void; open: boolean; setOpen: (open: boolean) => void }) {
  const nav = [
    { title: "WORKSPACE", items: [{ name: "Overview", icon: LayoutDashboard }, { name: "Communities", icon: Users }, { name: "Conversations", icon: MessageCircle }, { name: "Insights", icon: TrendingUp }] },
    { title: "YOUR SPACE", items: [{ name: "Saved reports", icon: Bookmark }, { name: "Settings", icon: Settings2 }] },
  ]
  return <>
    {open && <button aria-label="Close navigation" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/50 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[244px] flex-col border-r border-white/[0.07] bg-[#111512] px-4 py-5 transition-transform duration-300 lg:relative lg:z-auto lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-9 flex items-center justify-between px-2">
        <button onClick={() => onChange("Overview")} className="flex items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8f27a]">
          <span className="grid size-9 place-items-center rounded-xl bg-[#d8f27a] text-[#192014]"><BrainCircuit size={20} strokeWidth={2.2} /></span>
          <span><span className="block text-[15px] font-semibold tracking-[-0.03em] text-[#eef0e9]">socialsage</span><span className="text-[10px] font-medium tracking-[0.13em] text-[#747b71]">COMMUNITY INTEL</span></span>
        </button>
        <AnimatedButton className="text-[#788077] lg:hidden" label="Close navigation" onClick={() => setOpen(false)}><X size={17} /></AnimatedButton>
      </div>
      <button className="mb-7 flex w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.035] p-2.5 text-left transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[#d8f27a]" aria-label="Switch workspace">
        <span className="grid size-8 place-items-center rounded-lg bg-[#a7b9a0]/15 text-[11px] font-semibold text-[#c8d8bd]">N</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-[#e6eae2]">Northstar Studio</span><span className="text-[10px] text-[#777e74]">Pro workspace</span></span><ChevronDown size={14} className="text-[#7b8178]" />
      </button>
      <div className="flex-1 space-y-7">
        {nav.map(group => <div key={group.title}><p className="mb-2 px-2 text-[9px] font-semibold tracking-[0.17em] text-[#646b63]">{group.title}</p><nav aria-label={group.title}><ul className="space-y-1">{group.items.map(item => {
          const Icon = item.icon; const selected = active === item.name
          return <li key={item.name}><motion.button whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }} transition={spring} onClick={() => { onChange(item.name); setOpen(false) }} aria-current={selected ? "page" : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8f27a] ${selected ? "bg-[#d8f27a]/10 font-medium text-[#d8f27a]" : "text-[#949a90] hover:bg-white/[0.04] hover:text-[#e5e9df]"}`}><Icon size={16} strokeWidth={1.8} /><span className="flex-1">{item.name}</span>{item.name === "Conversations" && <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[9px] text-[#aab1a7]">12</span>}</motion.button></li>
        })}</ul></nav></div>)}
      </div>
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5"><div className="mb-2 flex items-center gap-2 text-[#d8f27a]"><Zap size={14} /><span className="text-[11px] font-medium">Sage intelligence</span></div><p className="text-[10px] leading-relaxed text-[#838980]">Your community is in a healthy growth cycle. Keep the conversations going.</p><button onClick={() => onChange("Insights")} className="mt-3 flex items-center gap-1 text-[10px] font-medium text-[#bdc5b5] hover:text-[#d8f27a]">View insights <ArrowRight size={12} /></button></div>
      <button className="mt-5 flex items-center gap-3 rounded-lg p-2 text-left hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#d8f27a]" aria-label="Open Alex Morgan profile"><span className="grid size-8 place-items-center rounded-full bg-[#646f5b] text-[10px] font-semibold text-white">AM</span><span className="flex-1"><span className="block text-[11px] font-medium text-[#e4e7df]">Alex Morgan</span><span className="text-[9px] text-[#7e857b]">Community lead</span></span><MoreHorizontal size={15} className="text-[#7e857b]" /></button>
    </aside>
  </>
}

function MetricCard({ metric, index, tick }: { metric: Metric; index: number; tick: number }) {
  const Icon = metric.icon
  const displayValue = metric.label === "Total members" ? (metric.value + tick * 3).toLocaleString() : metric.label === "Active conversations" ? (metric.value + tick % 18).toLocaleString() : metric.display
  return <motion.article variants={reveal} whileHover={{ y: -3, transition: { duration: 0.2 } }} className="rounded-2xl border border-white/[0.065] bg-[#171c18] p-4 sm:p-5">
    <div className="mb-5 flex items-center justify-between"><span className="text-[11px] text-[#969d92]">{metric.label}</span><span className="grid size-8 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.025] text-[#a6b196]"><Icon size={15} /></span></div>
    <div className="flex items-end justify-between gap-2"><motion.p key={displayValue} initial={{ opacity: 0.55, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[25px] font-semibold leading-none tracking-[-0.045em] text-[#f1f3ed] sm:text-[28px]">{displayValue}</motion.p><span className={`mb-0.5 flex items-center gap-0.5 text-[10px] font-medium ${metric.direction === "up" ? "text-[#c9e77a]" : "text-[#c9e77a]"}`}>{metric.direction === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{metric.delta}</span></div>
    <p className="mt-2 text-[9px] text-[#737b71]">{metric.detail}</p>
  </motion.article>
}

function EngagementChart({ range }: { range: string }) {
  const points = useMemo(() => trendValues[range].map((value, index) => ({ index, value })), [range])
  const width = 720, height = 190, margin = { top: 12, right: 8, bottom: 28, left: 34 }
  const x = d3.scaleLinear().domain([0, points.length - 1]).range([margin.left, width - margin.right])
  const y = d3.scaleLinear().domain([0, 110]).range([height - margin.bottom, margin.top])
  const path = d3.line<{index:number;value:number}>().x(d => x(d.index)).y(d => y(d.value)).curve(d3.curveMonotoneX)(points) ?? ""
  const area = d3.area<{index:number;value:number}>().x(d => x(d.index)).y0(y(0)).y1(d => y(d.value)).curve(d3.curveMonotoneX)(points) ?? ""
  return <div className="w-full overflow-hidden"><svg className="block h-[190px] w-full overflow-visible" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Engagement trend over the last ${range}`} preserveAspectRatio="none">
    <defs><linearGradient id="engagement-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#d8f27a" stopOpacity=".21"/><stop offset="95%" stopColor="#d8f27a" stopOpacity="0"/></linearGradient></defs>
    {[0, 25, 50, 75, 100].map(tick => <g key={tick}><line x1={margin.left} x2={width-margin.right} y1={y(tick)} y2={y(tick)} stroke="rgba(236,241,229,.065)" strokeDasharray={tick===0 ? "0" : "3 6"}/><text x={margin.left-8} y={y(tick)+3} fill="#717970" fontSize="9" textAnchor="end">{tick}</text></g>)}
    <motion.path key={`area-${range}`} d={area} fill="url(#engagement-fill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8 }} />
    <motion.path key={`line-${range}`} d={path} fill="none" stroke="#d8f27a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .9, ease: "easeOut" }} />
    {points.filter((_, index) => index % Math.ceil(points.length/6) === 0 || index === points.length-1).map(point => <text key={point.index} x={x(point.index)} y={height-8} fill="#717970" fontSize="9" textAnchor="middle">{range === "7 days" ? `Day ${point.index+1}` : `W${Math.max(1, Math.round(point.index/(points.length-1)*12))}`}</text>)}
    <motion.circle cx={x(points.length-1)} cy={y(points[points.length-1].value)} r="4" fill="#d8f27a" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .8, ...spring }} />
  </svg></div>
}

type NetworkNode = d3.SimulationNodeDatum & { id: string; label: string; group: number; radius: number }
type NetworkLink = d3.SimulationLinkDatum<NetworkNode> & { value: number }
function CommunityGraph() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => {
    if (!svgRef.current) return
    const nodes: NetworkNode[] = [
      {id:"Design",label:"Design systems",group:0,radius:24},{id:"Product",label:"Product makers",group:0,radius:20},{id:"Research",label:"Research club",group:0,radius:18},
      {id:"maya",label:"Maya Chen",group:1,radius:10},{id:"leo",label:"Leo Park",group:1,radius:9},{id:"amira",label:"Amira Jones",group:1,radius:9},{id:"sam",label:"Sam Rivera",group:1,radius:8},{id:"nina",label:"Nina Patel",group:1,radius:8},{id:"kai",label:"Kai Brooks",group:1,radius:8},{id:"jo",label:"Jo Kim",group:1,radius:7},{id:"ava",label:"Ava Reed",group:1,radius:7},{id:"eli",label:"Eli Ward",group:1,radius:7},{id:"zoe",label:"Zoe Tran",group:1,radius:7},{id:"noah",label:"Noah Lin",group:1,radius:7},{id:"rae",label:"Rae Morgan",group:1,radius:7},{id:"ivy",label:"Ivy Cole",group:1,radius:7},
    ]
    const links: NetworkLink[] = [{source:"Design",target:"Product",value:3},{source:"Design",target:"Research",value:2},{source:"Product",target:"Research",value:2},...["maya","leo","amira","sam","nina","kai","jo","ava","eli","zoe","noah","rae","ivy"].flatMap((id,i)=>[{source:i%3===0?"Design":i%3===1?"Product":"Research",target:id,value:i%2+1},{source:id,target:["maya","leo","sam","nina"][i%4],value:1}])]
    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()
    const width = 540, height = 300
    svg.attr("viewBox", `0 0 ${width} ${height}`)
    const root = svg.append("g")
    const link = root.append("g").attr("stroke", "rgba(192,209,175,.18)").attr("stroke-opacity", .8).selectAll("line").data(links).join("line").attr("stroke-width", d => d.value * .65)
    const node = root.append("g").selectAll<SVGGElement,NetworkNode>("g").data(nodes).join("g").attr("class","community-node").attr("role","button").attr("tabindex",0).attr("aria-label",d=>`${d.label}. Activate to inspect this node.`).attr("cursor", "grab").on("keydown",(event,d)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setSelected(d.label)}}).call(d3.drag<SVGGElement,NetworkNode,NetworkNode>().on("start",(event,d)=>{if(!event.active) simulation.alphaTarget(.3).restart();d.fx=d.x;d.fy=d.y}).on("drag",(event,d)=>{d.fx=event.x;d.fy=event.y}).on("end",(event,d)=>{if(!event.active)simulation.alphaTarget(0);d.fx=null;d.fy=null}))
    node.append("circle").attr("r",d=>d.radius+5).attr("fill",d=>d.group===0?"rgba(216,242,122,.075)":"rgba(171,189,163,.05)")
    node.append("circle").attr("r",d=>d.radius).attr("fill",d=>d.group===0?"#d8f27a":"#a8b8a2").attr("fill-opacity",d=>d.group===0?.92:.7).attr("stroke",d=>d.group===0?"#e4f7a7":"#d5ded0").attr("stroke-opacity",.7).attr("stroke-width",1.3)
    node.filter(d=>d.group===0).append("text").text(d=>d.id).attr("text-anchor","middle").attr("dy",d=>d.radius+18).attr("fill","#aeb7a9").attr("font-size",9).attr("font-family","Geist, sans-serif")
    node.on("click",(_,d)=>setSelected(d.label)).on("mouseenter",function(){d3.select(this).select("circle:nth-child(2)").attr("stroke-width",3)}).on("mouseleave",function(){d3.select(this).select("circle:nth-child(2)").attr("stroke-width",1.3)})
    const simulation = d3.forceSimulation<NetworkNode>(nodes).force("link",d3.forceLink<NetworkNode,NetworkLink>(links).id(d=>d.id).distance(d=>d.value===3?110:74).strength(.43)).force("charge",d3.forceManyBody().strength(-120)).force("center",d3.forceCenter(width/2,height/2)).force("collide",d3.forceCollide<NetworkNode>().radius(d=>d.radius+12).iterations(2)).alpha(1).alphaDecay(.035)
    simulation.on("tick",()=>{link.attr("x1",d=>(d.source as NetworkNode).x??0).attr("y1",d=>(d.source as NetworkNode).y??0).attr("x2",d=>(d.target as NetworkNode).x??0).attr("y2",d=>(d.target as NetworkNode).y??0);node.attr("transform",d=>`translate(${Math.max(d.radius+5,Math.min(width-d.radius-5,d.x??width/2))},${Math.max(d.radius+5,Math.min(height-d.radius-10,d.y??height/2))})`)}).on("end",()=>node.selectAll("circle").attr("fill-opacity",(_,i)=>i<3?.92:.7))
    return ()=>{simulation.on("end",null);simulation.stop()}
  }, [])
  return <div className="relative"><svg ref={svgRef} className="h-[285px] w-full touch-none" role="group" aria-label="Community relationship graph. Drag nodes to rearrange, or activate one to inspect it."/><AnimatePresence>{selected&&<motion.div initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:4}} className="absolute bottom-2 left-2 rounded-lg border border-white/10 bg-[#202720] px-3 py-2 text-[10px] text-[#e7ece0]">{selected}<button onClick={()=>setSelected(null)} className="ml-2 text-[#97a08f]" aria-label="Dismiss selected community"><X size={12}/></button></motion.div>}</AnimatePresence></div>
}

function AIChat() {
  const [messages,setMessages]=useState<ChatMessage[]>(initialMessages)
  const [input,setInput]=useState("")
  const [loading,setLoading]=useState(false)
  const scrollRef=useRef<HTMLDivElement>(null)
  useEffect(()=>{scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight,behavior:"smooth"})},[messages,loading])
  async function sendMessage(event:FormEvent<HTMLFormElement>, suggestion?:string){event.preventDefault();const text=(suggestion??input).trim();if(!text||loading)return;const next=[...messages,{role:"user" as const,content:text}];setMessages(next);setInput("");setLoading(true);    try{const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next.slice(-8)})});const data=await response.json() as {text?:string;error?:string};const responseText=data.text;if(!response.ok||typeof responseText!=="string")throw new Error(data.error??"Gemini is temporarily unavailable. Please try again.");setMessages(current=>[...current,{role:"assistant",content:responseText}])}catch(error){setMessages(current=>[...current,{role:"assistant",content:error instanceof Error?error.message:"Gemini is temporarily unavailable. Please try again."}])}finally{setLoading(false)}}
  return <section className="flex min-h-[430px] flex-col rounded-2xl border border-white/[0.07] bg-[#171c18] xl:min-h-0" aria-label="Sage AI community assistant">
    <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-4"><div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-[#d8f27a]/10 text-[#d8f27a]"><Sparkles size={15}/></span><div><h2 className="text-[12px] font-semibold text-[#e9ede5]">Ask Sage</h2><p className="flex items-center gap-1 text-[9px] text-[#828a7f]"><span className="size-1.5 rounded-full bg-[#cce67b]"/>Gemini intelligence</p></div></div><AnimatedButton label="Chat options" className="text-[#8a9287]"><MoreHorizontal size={17}/></AnimatedButton></div>
    <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite" aria-label="Chat messages">{messages.map((message,index)=><motion.div key={`${index}-${message.role}`} initial={{opacity:0,y:9,scale:.98}} animate={{opacity:1,y:0,scale:1}} transition={spring} whileHover={{scale:1.015}} whileTap={{scale:.985}} className={`flex gap-2.5 ${message.role==="user"?"flex-row-reverse":""}`}><span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${message.role==="assistant"?"bg-[#d8f27a]/10 text-[#d8f27a]":"bg-[#3c4840] text-[#e5eadd]"}`}>{message.role==="assistant"?<Sparkles size={12}/>:<span className="text-[8px] font-semibold">AM</span>}</span><div className={`max-w-[87%] rounded-2xl px-3 py-2.5 text-[10px] leading-[1.65] ${message.role==="assistant"?"rounded-tl-md bg-white/[0.045] text-[#c9cec5]":"rounded-tr-md bg-[#293228] text-[#e1e7da]"}`}>{message.content}</div></motion.div>)}{loading&&<motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="flex items-center gap-2.5" role="status" aria-label="Sage is thinking"><span className="grid size-6 place-items-center rounded-full bg-[#d8f27a]/10 text-[#d8f27a]"><Sparkles size={12}/></span><div className="flex items-center gap-1 rounded-xl bg-white/[0.045] px-3 py-3"><span className="typing-dot"/><span className="typing-dot delay-1"/><span className="typing-dot delay-2"/><span className="sr-only">Sage is thinking</span></div></motion.div>}</div>
    {messages.length<3&&<div className="flex flex-wrap gap-1.5 px-4 pb-3">{["What’s driving growth?","Spot at-risk members","Summarize this week"].map(s=><motion.button key={s} whileHover={{scale:1.025}} whileTap={{scale:.97}} onClick={e=>sendMessage(e as unknown as FormEvent<HTMLFormElement>,s)} className="rounded-full border border-white/[0.08] px-2.5 py-1.5 text-[9px] text-[#a9b1a4] transition-colors hover:border-[#d8f27a]/30 hover:text-[#d8f27a] focus-visible:outline-2 focus-visible:outline-[#d8f27a]">{s}</motion.button>)}</div>}
    <form onSubmit={sendMessage} className="mx-3 mb-3 flex items-center gap-2 rounded-xl border border-white/[0.09] bg-[#111512] p-2"><label htmlFor="sage-prompt" className="sr-only">Ask Sage about your community</label><input id="sage-prompt" value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about your community…" className="min-w-0 flex-1 bg-transparent px-1 text-[10px] text-[#edf0e8] outline-none placeholder:text-[#70786f] focus-visible:ring-0"/><motion.button type="submit" aria-label="Send message" disabled={loading||!input.trim()} whileHover={{scale:1.05}} whileTap={{scale:.94}} className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#d8f27a] text-[#1b2414] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"><Send size={14}/></motion.button></form>
  </section>
}

function OverviewContent({tick,range,setRange}: {tick:number;range:string;setRange:(value:string)=>void}) {
  return <motion.div key="Overview" initial="hidden" animate="show" variants={stagger} className="space-y-5">
    <motion.section variants={reveal} className="rounded-2xl border border-white/[0.07] bg-[#171c18] p-4 sm:p-5"><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><h2 className="text-[13px] font-semibold text-[#edf0e8]">Engagement over time</h2><span className="rounded-md bg-[#d8f27a]/10 px-1.5 py-0.5 text-[8px] font-medium text-[#d8f27a]">LIVE DEMO</span></div><p className="mt-1 text-[10px] text-[#7b8379]">Community-wide activity across all channels</p></div><div className="flex rounded-lg border border-white/[0.07] bg-[#111512] p-0.5" role="group" aria-label="Choose chart date range">{["7 days","30 days","90 days"].map(value=><button key={value} onClick={()=>setRange(value)} aria-pressed={range===value} className={`rounded-md px-2 py-1.5 text-[9px] transition-colors focus-visible:outline-2 focus-visible:outline-[#d8f27a] ${range===value?"bg-[#293128] text-[#d8f27a]":"text-[#7d857a] hover:text-[#e2e8dc]"}`}>{value}</button>)}</div></div><div className="mb-2 flex items-baseline gap-2"><span className="text-[23px] font-semibold tracking-[-0.04em] text-[#f0f2ec]">68.4%</span><span className="text-[9px] text-[#cce67b]">↑ 8.2%</span><span className="text-[9px] text-[#737b72]">engagement rate</span></div><EngagementChart range={range}/></motion.section>
    <motion.section variants={reveal} className="rounded-2xl border border-white/[0.07] bg-[#171c18] p-4 sm:p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="text-[13px] font-semibold text-[#edf0e8]">Community connections</h2><p className="mt-1 text-[10px] text-[#7b8379]">How members move between spaces</p></div><AnimatedButton className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-2.5 py-1.5 text-[9px] text-[#aab1a5] hover:bg-white/[0.04]" label="Explore network"><Compass size={12}/> Explore</AnimatedButton></div><CommunityGraph/><div className="flex items-center gap-4 border-t border-white/[0.06] pt-3 text-[9px] text-[#858d81]"><span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#d8f27a]"/>Communities</span><span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#a8b8a2]"/>Members</span><span className="ml-auto">Drag nodes to explore</span></div></motion.section>
    <motion.section variants={reveal} className="rounded-2xl border border-white/[0.07] bg-[#171c18] p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-[13px] font-semibold text-[#edf0e8]">Growing communities</h2><p className="mt-1 text-[10px] text-[#7b8379]">Your most active spaces this month</p></div><button className="flex items-center gap-1 text-[10px] text-[#aeb5a7] hover:text-[#d8f27a]">All communities <ArrowRight size={12}/></button></div><div className="grid gap-2 sm:grid-cols-3">{communities.map((community,index)=><motion.button key={community.name} variants={reveal} whileHover={{y:-2,scale:1.01}} whileTap={{scale:.98}} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#121713] p-3 text-left focus-visible:outline-2 focus-visible:outline-[#d8f27a]"><span className={`grid size-9 place-items-center rounded-xl text-[11px] font-semibold ${index===0?"bg-[#d8f27a]/10 text-[#d8f27a]":index===1?"bg-[#a8b8a2]/10 text-[#b9cabb]":"bg-[#bbc5a6]/10 text-[#c5cea9]"}`}>{community.name.slice(0,1)}</span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-medium text-[#e2e7de]">{community.name}</span><span className="text-[9px] text-[#747d73]">{community.members} members</span></span><span className="text-[9px] text-[#cce67b]">{community.growth}</span></motion.button>)}</div></motion.section>
  </motion.div>
}

function SecondaryContent({section}: {section:string}) {
  const isCommunity=section==="Communities", isConversations=section==="Conversations", isSaved=section==="Saved reports", isSettings=section==="Settings"
  return <motion.div key={section} initial="hidden" animate="show" variants={stagger} className="space-y-5"><motion.section variants={reveal} className="rounded-2xl border border-white/[0.07] bg-[#171c18] p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#d8f27a]/10 text-[#d8f27a]">{isCommunity?<Users size={18}/>:isConversations?<MessageCircle size={18}/>:isSaved?<Bookmark size={18}/>:isSettings?<Settings2 size={18}/>:<TrendingUp size={18}/>}</span><div><h2 className="text-[16px] font-semibold text-[#edf0e8]">{section}</h2><p className="mt-1 text-[10px] text-[#828a7f]">{isCommunity?"Explore the people and spaces shaping your community.":isConversations?"Recent conversations across your community.":isSaved?"Your saved community reports and research.":isSettings?"Manage workspace preferences and notifications.":"A closer look at what’s changing across your community."}</p></div></div>
    {isSettings?<div className="space-y-3">{["Weekly community digest","Growth alerts","Member milestone notifications"].map((setting,index)=><label key={setting} className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.06] p-3 text-[11px] text-[#c8cec3]">{setting}<input type="checkbox" defaultChecked={index!==1} className="size-4 accent-[#d8f27a] focus-visible:outline-2 focus-visible:outline-[#d8f27a]"/></label>)}</div>:<div className="space-y-2">{(isCommunity?communities.map(c=>({title:c.name,sub:`${c.tag} · ${c.members} members`,time:`${c.growth} this month`,icon:Users})):isConversations?activities.map(a=>({title:a.title,sub:a.subtitle,time:a.time,icon:a.icon})):isSaved?[{title:"Monthly community pulse",sub:"November 2026 · 8 min read",time:"Saved yesterday",icon:FileText},{title:"Member retention review",sub:"October 2026 · 5 min read",time:"Saved Nov 18",icon:FileText}]:activities.map(a=>({title:a.title,sub:a.subtitle,time:a.time,icon:a.icon}))).map((item,index)=>{const Icon=item.icon;return <motion.article key={item.title} variants={reveal} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#121713] p-3.5"><span className="grid size-9 place-items-center rounded-lg bg-white/[0.04] text-[#b6c0ae]"><Icon size={15}/></span><span className="min-w-0 flex-1"><span className="block text-[11px] font-medium text-[#e1e6dc]">{item.title}</span><span className="block truncate text-[9px] text-[#7d857a]">{item.sub}</span></span><span className="text-[9px] text-[#cce67b]">{item.time}</span></motion.article>})}</div>}
  </motion.section><motion.section variants={reveal} className="rounded-2xl border border-white/[0.07] bg-[#171c18] p-5"><h3 className="mb-2 text-[12px] font-semibold text-[#e9ede5]">Community pulse</h3><p className="text-[10px] leading-relaxed text-[#929a8e]">Member conversations are trending upward this month. Design systems and product craft are bringing new members into the Northstar Studio community.</p></motion.section></motion.div>
}

export default function SocialSageDashboard() {
  const [active,setActive]=useState("Overview")
  const [range,setRange]=useState("30 days")
  const [tick,setTick]=useState(0)
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const [notice,setNotice]=useState("")
  useEffect(()=>{const timer=window.setInterval(()=>setTick(n=>n+1),5000);return()=>window.clearInterval(timer)},[])
  function exportReport(){const report={generatedAt:new Date().toISOString(),workspace:"Northstar Studio",metrics:initialMetrics.map(m=>({metric:m.label,value:m.display,change:m.delta})),communities};const blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="socialsage-community-report.json";a.click();URL.revokeObjectURL(url);setNotice("Report downloaded") ;window.setTimeout(()=>setNotice(""),2500)}
  return <main className="socialsage flex min-h-screen bg-[#111512] font-sans text-[#edf0e8]"><Sidebar active={active} onChange={setActive} open={sidebarOpen} setOpen={setSidebarOpen}/>
    <div className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-[60px] items-center justify-between border-b border-white/[0.07] bg-[#111512]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8"><div className="flex min-w-0 items-center gap-3"><AnimatedButton label="Open navigation" className="grid size-8 shrink-0 place-items-center rounded-lg text-[#a4aba0] hover:bg-white/[0.05] lg:hidden" onClick={()=>setSidebarOpen(true)}><Menu size={17}/></AnimatedButton><div className="hidden items-center gap-2 text-[10px] text-[#798177] sm:flex"><span>Northstar Studio</span><ChevronRight size={12}/></div><h1 className="truncate text-[12px] font-medium text-[#e1e6dc]">{active}</h1></div><div className="flex items-center gap-2"><button aria-label="Search dashboard" className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 text-[9px] text-[#81897e] hover:border-white/20 sm:flex"><Search size={13}/> Search <kbd className="ml-2 rounded border border-white/[0.09] px-1 py-0.5 text-[8px]">⌘ K</kbd></button><AnimatedButton label="Notifications" className="relative grid size-8 place-items-center rounded-lg text-[#a1a99d] hover:bg-white/[0.05]"><Bell size={16}/><span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#d8f27a] ring-2 ring-[#111512]"/></AnimatedButton><div className="mx-1 h-5 w-px bg-white/[0.09]"/><span className="hidden items-center gap-1.5 text-[9px] text-[#8e968a] sm:flex"><span className="size-1.5 animate-pulse rounded-full bg-[#cce67b]"/>Live demo</span></div></header>
      <div className="mx-auto max-w-[1580px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8"><motion.div key={active+"head"} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={spring} className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><div className="mb-1.5 flex items-center gap-2 text-[9px] text-[#849080]"><CalendarDays size={12}/><span>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase()}</span><span className="text-[#50594e]">·</span><span>LAST {range.toUpperCase()}</span></div><h2 className="text-[22px] font-semibold tracking-[-0.045em] text-[#f0f2ec] sm:text-[25px]">Good morning, Alex <span aria-hidden="true">—</span></h2><p className="mt-1 text-[10px] text-[#879084]">Here’s what’s happening in your community today.</p></div><div className="flex items-center gap-2"><AnimatedButton label="Share dashboard" onClick={async()=>{try{if(navigator.share)await navigator.share({title:"SocialSage community dashboard",url:location.href});else {await navigator.clipboard.writeText(location.href);setNotice("Dashboard link copied");window.setTimeout(()=>setNotice(""),2500)}}catch{}}} className="grid size-8 place-items-center rounded-lg border border-white/[0.08] text-[#9da69a] hover:bg-white/[0.04]"><Share2 size={14}/></AnimatedButton><AnimatedButton label="Download report" onClick={exportReport} className="flex h-8 items-center gap-2 rounded-lg bg-[#d8f27a] px-3 text-[10px] font-semibold text-[#192014] hover:bg-[#e3f6a4]"><Download size={13}/> <span className="hidden sm:inline">Export report</span><span className="sm:hidden">Export</span></AnimatedButton></div></motion.div>
        <motion.section initial="hidden" animate="show" variants={stagger} className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{initialMetrics.map((metric,index)=><MetricCard key={metric.label} metric={metric} index={index} tick={tick}/>)}</motion.section>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]"><div className="min-w-0">{active==="Overview"?<OverviewContent tick={tick} range={range} setRange={setRange}/>:<SecondaryContent section={active}/>}</div><AIChat/></div>
      </div>
      <AnimatePresence>{notice&&<motion.div role="status" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-white/10 bg-[#222920] px-4 py-3 text-[11px] text-[#e5eadd] shadow-xl"><Check size={14} className="text-[#d8f27a]"/>{notice}</motion.div>}</AnimatePresence>
    </div>
  </main>
}
