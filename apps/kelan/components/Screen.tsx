'use client';

import type { ReactNode } from 'react';
import { Button, DetailPanel, PageFrame, PageHeader, Pane } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';

export type Detail = {
  title: string;
  /** Accessible name of the panel. */
  label: string;
  over?: string;
  fact?: string;
  avatar?: { name: string; seed: string };
  headerExtra?: ReactNode;
  body: ReactNode;
};

type ScreenProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  back?: { label: string; onPress: () => void };
  /** The record beside the page; shown while the panel is open. */
  detail?: Detail | null;
  children: ReactNode;
};

/** A page of Kelan: its header, its content and, beside it, the chosen record. */
export function Screen({ title, description, action, back, detail, children }: ScreenProps) {
  const { t, panelOpen, setPanelOpen, panelWidth, setPanelWidth, savePanelWidth } = useKelan();

  return (
    <>
      <Pane kind="page" label={title}>
        <PageFrame>
          <PageHeader
            title={title}
            description={description}
            back={back}
            action={
              detail && !panelOpen ? (
                <Button onPress={() => setPanelOpen(true)} keyshortcuts="Meta+Shift+J">
                  {t('Mostrar ficha', 'Show details')}
                </Button>
              ) : (
                action
              )
            }
          />
          {children}
        </PageFrame>
      </Pane>
      {detail && panelOpen && (
        <DetailPanel
          label={detail.label}
          title={detail.title}
          over={detail.over}
          fact={detail.fact}
          avatar={detail.avatar}
          headerExtra={detail.headerExtra}
          onHide={() => setPanelOpen(false)}
          hideLabel={t('Ocultar ficha', 'Hide details')}
          width={panelWidth}
          onWidthChange={setPanelWidth}
          onWidthCommit={savePanelWidth}
          resizeLabel={t('Cambiar el ancho de la ficha', 'Resize the details')}
        >
          {detail.body}
        </DetailPanel>
      )}
    </>
  );
}
