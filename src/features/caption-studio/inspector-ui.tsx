"use client";

import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import ui from "./workbench.module.css";

const FocusedInspector = createContext(false);
type IconName = ComponentProps<typeof Icon>["name"];

export function ToolRow({ title, description, icon = "wrench", onClick, expanded }: { title: string; description?: string; icon?: IconName; onClick: () => void; expanded?: boolean }) {
  return <button type="button" className={ui.toolRow} data-cx-tool-row onClick={onClick} aria-expanded={expanded}>
    <span className={ui.toolIcon} data-cx-tool-icon><Icon name={icon} size={16} /></span>
    <span data-cx-tool-copy><strong>{title}</strong>{description && <small>{description}</small>}</span>
    <Icon name="chevron" size={14} />
  </button>;
}

export function ToolHeading({ title, description }: { title: string; description?: string }) {
  return <div className={ui.toolHeading} data-cx-tool-heading><h3>{title}</h3>{description && <p>{description}</p>}</div>;
}

export function ToolBack({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className={ui.toolBack} data-cx-tool-back onClick={onClick}><Icon name="chevron" size={14} />Back to {label}</button>;
}

export function FocusedToolContent({ children }: { children: ReactNode }) {
  return <FocusedInspector.Provider value={true}>{children}</FocusedInspector.Provider>;
}

export function InspectorDetail({ children, title, description, label, onBack }: { children: ReactNode; title: string; description?: string; label: string; onBack: () => void }) {
  return <FocusedInspector.Provider value={true}><div className={ui.toolDetail} data-cx-tool-detail>
    <ToolBack label={label} onClick={onBack} />
    <ToolHeading title={title} description={description} />
    {children}
  </div></FocusedInspector.Provider>;
}

export function ToolDisclosure({ summary, children, className }: { summary: ReactNode; children: ReactNode; className: string }) {
  const focused = useContext(FocusedInspector);
  return <details data-cx-tool-disclosure data-cx-focused={focused || undefined} className={focused ? `${className} ${ui.embeddedTool}` : className} open={focused ? true : undefined}>
    <summary hidden={focused}>{summary}</summary>
    {children}
  </details>;
}

import {useDomain,useStudioStore} from './studio-store'
import skin from './appearance.module.css'
import {X} from 'lucide-react'
export function SelectionHeader({close}:{close:()=>void}){
 const [element]=useDomain(useStudioStore().selectionState.selectedElement)
 if(!element)return null
 return <div className={skin.context}><strong>{{video:"Video clip",audio:"Audio clip",mask:"Privacy mask"}[element.type]}</strong><button aria-label="Close inspector" onClick={close}><X size={16}/></button></div>
}
