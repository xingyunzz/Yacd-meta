import * as React from 'react';

import { Trash2, X } from '~/components/shared/FeatherIcons';
import Modal from '~/components/shared/Modal';
import Switch from '~/components/shared/SwitchThemed';
import { t } from '~/i18n/en';
import type {
  ConnectionColumn,
  ConnectionSettings,
  SourceMapItem,
} from '~/modules/connections/utils';

import { ColumnsEditor } from './ColumnsEditor';
import s from './ConnectionSettingsModal.module.scss';

type Props = {
  isOpen: boolean;
  onRequestClose: () => void;
  settings: ConnectionSettings;
  updateSettings: (patch: Partial<ConnectionSettings>) => void;
  visibleColumns: ConnectionColumn[];
  addColumn: (id: string) => void;
  removeColumn: (id: string) => void;
  setColumns: (ids: string[]) => void;
  resetColumns: () => void;
  sourceMap: SourceMapItem[];
  setSourceMap: (updater: React.SetStateAction<SourceMapItem[]>) => void;
};

export default function ConnectionSettingsModal({
  isOpen,
  onRequestClose,
  settings,
  updateSettings,
  visibleColumns,
  addColumn,
  removeColumn,
  setColumns,
  resetColumns,
  sourceMap,
  setSourceMap,
}: Props) {
  const setSource = (key: keyof SourceMapItem, index: number, value: string) => {
    setSourceMap((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      title={t('conn_settings')}
      className={s.modal}
      overlayClassName={s.overlay}
    >
      <div className={s.header}>
        <span className={s.headerTitle}>{t('conn_settings')}</span>
        <button
          type="button"
          className={s.headerClose}
          onClick={onRequestClose}
          aria-label={t('close')}
        >
          <X size={15} />
        </button>
      </div>

      <div className={s.sections}>
        <SettingsSection title={t('conn_settings_general')}>
          <div className={s.settings}>
            <div className={s.setting}>
              <SettingHead
                label={t('hide_conn')}
                hint={t('hide_conn_hint')}
                checked={settings.hideEnabled}
                onChange={(value) => updateSettings({ hideEnabled: value })}
              />
              <input
                type="text"
                className={s.textInput}
                value={settings.hideRegex}
                placeholder="direct|dns-out"
                aria-label={t('hide_conn_regex')}
                onChange={(e) => updateSettings({ hideRegex: e.target.value })}
              />
            </div>
            <div className={s.setting}>
              <SettingHead
                label={t('full_chain')}
                checked={settings.fullChain}
                onChange={(value) => updateSettings({ fullChain: value })}
              />
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          title={t('custom_columns')}
          action={
            <button type="button" className={s.ghostBtn} onClick={resetColumns}>
              {t('reset_default_columns')}
            </button>
          }
        >
          <ColumnsEditor
            visibleColumns={visibleColumns}
            setColumns={setColumns}
            addColumn={addColumn}
            removeColumn={removeColumn}
          />
        </SettingsSection>

        <SettingsSection
          title={t('client_tag')}
          description={t('sourceip_tip')}
          action={
            <button
              type="button"
              className={s.ghostBtn}
              onClick={() => setSourceMap((prev) => [...prev, { reg: '', name: '' }])}
            >
              {t('add_tag')}
            </button>
          }
        >
          {sourceMap.length === 0 ? (
            <div className={s.empty}>{t('client_tag_empty')}</div>
          ) : (
            <div className={s.tagTable}>
              <div className={s.tagHead}>
                <span>{t('c_source')}</span>
                <span>{t('device_name')}</span>
              </div>
              {sourceMap.map((item, index) => (
                <div key={index} className={s.tagRow}>
                  <input
                    type="text"
                    className={s.textInput}
                    value={item.reg}
                    placeholder="192.168.1.10"
                    aria-label={t('c_source')}
                    onChange={(e) => setSource('reg', index, e.target.value)}
                  />
                  <input
                    type="text"
                    className={s.textInput}
                    value={item.name}
                    placeholder={t('device_name')}
                    aria-label={t('device_name')}
                    onChange={(e) => setSource('name', index, e.target.value)}
                  />
                  <button
                    type="button"
                    className={s.deleteBtn}
                    onClick={() => setSourceMap((prev) => prev.filter((_, i) => i !== index))}
                    title={t('delete')}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SettingsSection>
      </div>

      <div className={s.footer}>
        <button type="button" className={s.primaryBtn} onClick={onRequestClose}>
          {t('done')}
        </button>
      </div>
    </Modal>
  );
}

function SettingsSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const headingId = React.useId();
  return (
    <section className={s.section} aria-labelledby={headingId}>
      <div className={s.sectionHead}>
        <div>
          <h3 id={headingId} className={s.sectionTitle}>
            {title}
          </h3>
          {description ? <p className={s.sectionDesc}>{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function SettingHead({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className={s.settingHead}>
      <span className={s.settingText}>
        <span className={s.settingLabel}>{label}</span>
        {hint ? <span className={s.settingHint}>{hint}</span> : null}
      </span>
      <span className={s.settingControl}>
        <Switch checked={checked} onChange={onChange} />
      </span>
    </label>
  );
}
