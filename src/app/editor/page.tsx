import { Suspense } from 'react';
import type { Metadata } from 'next';
import { EditorWorkspace } from '@/components/editor/EditorWorkspace';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Studio — Byline',
  description: 'Byline 免登录互动杂志叙事编辑器：左侧轻量节拍写作，右侧 60fps 实时预览。',
};

export default function EditorPage() {
  const configuredBaseUrl =
    process.env.BYLINE_BASE_URL?.trim().replace(/\/+$/, '') || undefined;
  const agentAuthRequired = Boolean(process.env.BYLINE_AGENT_API_KEY?.trim());

  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center bg-[#FBF9F5] text-[#57534E] byline-mono text-xs">
          Loading Byline Studio...
        </div>
      }
    >
      <EditorWorkspace
        configuredBaseUrl={configuredBaseUrl}
        agentAuthRequired={agentAuthRequired}
      />
    </Suspense>
  );
}
