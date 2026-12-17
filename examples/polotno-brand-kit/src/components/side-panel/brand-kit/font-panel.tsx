import React from 'react';
import {observer} from 'mobx-react-lite';
import {
  Button,
  Switch,
  Input,
  NumericInput,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Separator,
} from 'polotno/primitives';
import {type Typography, useBrandKit} from './context';
import {useInfiniteAPI} from 'polotno/utils/use-api';
import type {StoreType} from 'polotno/model/store';
import styled from 'polotno/utils/styled';
import {t} from 'polotno/utils/l10n';
import {Grid, GridItem, ItemActions, ItemInfo, ItemPreview} from './grid';
import {BrandKitDeleteAlert, BrandKitHeader, BrandKitModal, BrandKitModalActions} from './shared-components';
import {fetcher} from 'polotno/toolbar/text-toolbar';
import useSWR from 'swr';
import {getGoogleFontImage, getGoogleFontsListAPI} from 'polotno/utils/api';
import {getFontsList, globalFonts, isGoogleFontChanged} from 'polotno/utils/fonts';
import type {TextElementType} from 'polotno/model/text-model';
import {FixedSizeList} from 'react-window';

const Image = styled('img')`
    height: 20px;

    .dark & {
        filter: invert(1);
    }
`;

const FontItem = ({fontFamily, handleClick, active, store, isCustom}: {
  fontFamily: string;
  handleClick: () => void;
  active: boolean;
  store: StoreType;
  isCustom: boolean;
}) => {
  const [useImagePreview, setUseImagePreview] = React.useState(!isCustom);
  
  React.useEffect(() => {
    if (!useImagePreview) {
      store.loadFont(fontFamily);
    }
  }, [fontFamily, useImagePreview]);
  
  const handleError = () => {
    setUseImagePreview(false);
  };
  
  if (fontFamily === '_divider') {
    return (
        <div style={{paddingTop: '10px'}}>
          <Separator/>
        </div>
    );
  }
  
  const inner = useImagePreview ? (
      <Image
          src={getGoogleFontImage(fontFamily)}
          alt={fontFamily}
          onError={handleError}
      />
  ) : (
      fontFamily
  );
  return (
      <div
          onClick={handleClick}
          style={{
            fontFamily: '"' + fontFamily + '"',
            padding: '6px 10px',
            cursor: 'pointer',
            borderRadius: 4,
            background: active ? 'var(--pn-accent, #eee)' : 'transparent',
          }}
      >
        {inner}
      </div>
  );
};

const FontMenu = ({store, fonts, activeFont, activeFontLabel, onFontSelect}: {
  store: StoreType;
  fonts: string[];
  activeFont: string;
  activeFontLabel: string;
  onFontSelect: (family: string) => void;
}) => {
  const [query, setQuery] = React.useState('');
  
  const filteredFonts = fonts.filter((font) => {
    return font.toLowerCase().indexOf(query.toLowerCase()) >= 0;
  });
  
  return (
      <Popover>
        <PopoverContent>
            <div>
              <Input autoFocus onChange={(e) => setQuery(e.target.value)} value={query} />
              <div style={{paddingTop: '5px'}}>
                <FixedSizeList
                    height={Math.min(400, filteredFonts.length * 30) + 10}
                    width={210}
                    itemCount={filteredFonts.length}
                    itemSize={30}
                    children={({index, style}) => {
                      const item = filteredFonts[index];
                      return (
                          <div style={style}>
                            <FontItem
                                key={item}
                                fontFamily={item}
                                active={activeFont === item}
                                handleClick={() => onFontSelect(item)}
                                store={store}
                                isCustom={
                                    store.fonts.some((f) => f.fontFamily === item) ||
                                    globalFonts.some((f) => f.fontFamily === item)
                                }
                            />
                          </div>
                      );
                    }}
                />
              </div>
            </div>
        </PopoverContent>
        <PopoverTrigger
          render={
            <Button
                variant="ghost"
                style={{
                  marginRight: '5px',
                  fontFamily: '"' + activeFont + '"',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  maxHeight: '30px',
                }}
            >
              {activeFontLabel} ▾
            </Button>
          }
        />
      </Popover>
  );
};

const FontFormGroup = ({ label, labelFor, style, children }: any) => (
  <div style={{ marginBottom: 15, ...style }}>
    <label
      htmlFor={labelFor}
      style={{ display: 'block', marginBottom: 4, fontSize: 12 }}
    >
      {label}
    </label>
    {children}
  </div>
);

interface FontPanelProps {
  store: StoreType;
  columns?: number;
}

interface FontFormState {
  name: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
}

function previewStyle(font: FontFormState): React.CSSProperties {
  return {
    fontFamily: font.fontFamily,
    fontSize: Math.min(font.fontSize, 24),
    fontWeight: font.bold ? 'bold' : 'normal',
    fontStyle: font.italic ? 'italic' : 'normal',
    textDecoration: `${font.underline ? 'underline' : ''} ${font.strikethrough ? 'line-through' : ''}`.trim(),
  };
}

const defaultFontFormState: FontFormState = {
  name: '',
  fontFamily: 'Arial',
  fontSize: 16,
  lineHeight: 1.2,
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false
};

const googleFonts = getFontsList();

const SelectFontFamily = observer(({value, store, onFontSelect}: {
  store: StoreType; value: string; onFontSelect: (fontFamily: string) => void;
}) => {
  const {data, mutate} = useSWR(getGoogleFontsListAPI(), fetcher, {
    isPaused: () => isGoogleFontChanged(),
    fallbackData: []
  });
  
  // a developer may change fonts list, so let's pause the fetch in that case
  React.useEffect(() => {
    mutate();
  }, [isGoogleFontChanged()]);
  
  const allFonts = store.fonts
      .concat(globalFonts)
      .map((f) => f.fontFamily)
      .concat(data?.length && !isGoogleFontChanged() ? data : googleFonts);
  
  // I was not able to setup blueprint styles correctly
  // to set max width of the button with ellipsis on overflow
  // so lets just ugly cut long name with js
  let fontFamily = value;
  if (fontFamily.length > 15) {
    fontFamily = fontFamily.slice(0, 15) + '...';
  }
  
  const usedFonts: Array<string> = [];
  store.find((el) => {
    if (el.type === 'text') {
      usedFonts.push(el.fontFamily);
    }
    return false;
  });
  const displayFonts = [
    ...new Set(usedFonts.concat('_divider').concat(allFonts))
  ];
  return (
      <FontMenu
          fonts={displayFonts}
          activeFont={value}
          activeFontLabel={fontFamily}
          store={store}
          onFontSelect={onFontSelect}
      />
  );
});

export const FontPanel = observer(({store, columns = 3}: FontPanelProps) => {
  const {typography} = useBrandKit();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingFont, setEditingFont] = React.useState<Typography | null>(null);
  const [formState, setFormState] = React.useState<FontFormState>(defaultFontFormState);
  const [isDeleting, setIsDeleting] = React.useState<Typography | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  
  const PAGE_SIZE = 20;
  const {loadMore, isReachingEnd, items, isLoading: isLoadingItems, reset, setQuery} =
      useInfiniteAPI({
        defaultQuery: '',
        getAPI: ({page, query}) => JSON.stringify({type: 'typography', page, query, pageSize: PAGE_SIZE}),
        fetchFunc: async (key: string) => {
          const {page, query, pageSize} = JSON.parse(key);
          return typography.listTypography({page, query, pageSize});
        }
      });
  
  const handleFontSelect = (font: Typography) => {
    // Apply typography to selected elements
    store.selectedElements.forEach((element) => {
      if (element.type === 'text') {
        (element as TextElementType).set({
          fontFamily: font.fontFamily,
          fontSize: font.fontSize,
          lineHeight: font.lineHeight,
          fontWeight: font.bold ? 'bold' : 'normal',
          fontStyle: font.italic ? 'italic' : 'normal',
          textDecoration: `${font.underline ? 'underline' : ''} ${font.strikethrough ? 'line-through' : ''}`.trim(),
        });
      }
    });
  };
  
  const handleCreateFont = () => {
    if (store.selectedElements.length && store.selectedElements[0].type === 'text') {
      const element = store.selectedElements[0] as TextElementType;
      setFormState({
        name: '',
        fontFamily: element.fontFamily,
        fontSize: Math.floor(element.fontSize),
        strikethrough: element.textDecoration.includes('line-through'),
        italic: element.fontStyle === 'italic',
        lineHeight: element.lineHeight ? +element.lineHeight : 1.2,
        underline: element.textDecoration.includes('underline'),
        bold: element.fontWeight === 'bold'
      })
    } else {
      setFormState(defaultFontFormState);
    }
    setEditingFont(null);
    setIsModalOpen(true);
  };
  
  const handleEditFont = (font: Typography) => {
    setEditingFont(font);
    setFormState({
      name: font.name,
      fontFamily: font.fontFamily,
      fontSize: font.fontSize,
      lineHeight: font.lineHeight,
      bold: font.bold,
      italic: font.italic,
      underline: font.underline,
      strikethrough: font.strikethrough
    });
    setIsModalOpen(true);
  };
  
  const handleCancel = () => {
    setEditingFont(null);
    setFormState(defaultFontFormState);
    setIsModalOpen(false);
  };
  
  const handleDeleteFont = (font: Typography) => {
    setIsDeleting(font);
  };
  
  const handleSaveFont = async () => {
    if (!formState.name || !formState.fontFamily) return;
    
    setIsLoading(true);
    try {
      if (editingFont) {
        const fontData = {
          id: editingFont.id,
          name: formState.name,
          fontFamily: formState.fontFamily,
          fontSize: formState.fontSize,
          lineHeight: formState.lineHeight,
          bold: formState.bold,
          italic: formState.italic,
          underline: formState.underline,
          strikethrough: formState.strikethrough
        };
        await typography.updateTypography(fontData);
      } else {
        const fontData = {
          name: formState.name,
          fontFamily: formState.fontFamily,
          fontSize: formState.fontSize,
          lineHeight: formState.lineHeight,
          bold: formState.bold,
          italic: formState.italic,
          underline: formState.underline,
          strikethrough: formState.strikethrough
        };
        await typography.createTypography(fontData);
      }
      
      setIsModalOpen(false);
      reset();
    } catch (error) {
      console.error('Failed to save font:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleConfirmDelete = async () => {
    if (!isDeleting) return;
    
    setIsLoading(true);
    try {
      await typography.deleteTypography(isDeleting.id);
      setIsDeleting(null);
      reset();
    } catch (error) {
      console.error('Failed to delete font:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const renderFontItem = (font: Typography) => (
      <GridItem key={font.id}>
        <ItemPreview
            style={{
              display: 'grid',
              placeItems: 'center',
              backgroundColor: '#f5f8fa',
              color: '#2c3e50',
              textAlign: 'center',
              padding: 8,
              lineHeight: 1.2,
              ...previewStyle(font),
            }}
            onClick={() => handleFontSelect(font)}
        >
          {t('brandKit.sampleText')}
        </ItemPreview>
        <ItemInfo>
          <div style={{fontWeight: 'bold'}}>{font.name}</div>
          <div style={{fontSize: '10px', color: '#666'}}>
            {font.fontFamily} {font.fontSize}px
          </div>
        </ItemInfo>
        <ItemActions>
          <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => {
                e.stopPropagation();
                handleEditFont(font);
              }}
          >
              ✎
          </Button>
          <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteFont(font);
              }}
          >
              🗑
          </Button>
        </ItemActions>
      </GridItem>
  );
  
  return (
      <>
        <BrandKitHeader
            onAddClick={handleCreateFont}
            addButtonText={t('brandKit.addFont')}
            onSearch={setQuery}
        />
        
        <Grid
            items={items.map(item => item.items).flat()}
            columns={columns}
            isLoadingItems={isLoadingItems}
            isReachingEnd={isReachingEnd}
            loadMore={loadMore}
            renderItem={renderFontItem}
            endMessage={t('brandKit.noMoreFontsToLoad')}
        />
        
        {/* Create/Edit Modal */}
        <BrandKitModal
            isOpen={isModalOpen}
            onClose={handleCancel}
            title={editingFont ? t('brandKit.editFont') : t('brandKit.createFont')}
            width="500px"
        >
          <FontFormGroup label={t('brandKit.fontName')} labelFor="font-name">
            <Input
                id="font-name"
                value={formState.name}
                onChange={(e) => setFormState({...formState, name: e.target.value})}
                placeholder={t('brandKit.enterFontName')}
            />
          </FontFormGroup>
          
          <FontFormGroup label={t('brandKit.fontFamily')} labelFor="font-family">
            <SelectFontFamily
                store={store}
                value={formState.fontFamily}
                onFontSelect={(fontFamily) => setFormState({...formState, fontFamily})}
            />
          </FontFormGroup>
          
          <div style={{display: 'flex', gap: '15px'}}>
            <FontFormGroup label={t('brandKit.fontSize')} labelFor="font-size" style={{flex: 1}}>
              <NumericInput
                  id="font-size"
                  value={formState.fontSize}
                  onValueChange={(value: number) => setFormState({...formState, fontSize: value || 16})}
                  min={8}
                  max={200}
              />
            </FontFormGroup>
          </div>
          
          <FontFormGroup label={t('brandKit.lineHeight')} labelFor="line-height">
            <NumericInput
                id="line-height"
                value={formState.lineHeight}
                onValueChange={(value: number) => setFormState({...formState, lineHeight: value || 1.2})}
                min={0.5}
                max={3}
            />
          </FontFormGroup>
          
          <div style={{display: 'flex', gap: '20px', flexWrap: 'wrap'}}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Switch
                  checked={formState.bold}
                  onCheckedChange={(checked) => setFormState({...formState, bold: checked})}
              />
              {t('brandKit.bold')}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Switch
                  checked={formState.italic}
                  onCheckedChange={(checked) => setFormState({...formState, italic: checked})}
              />
              {t('brandKit.italic')}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Switch
                  checked={formState.underline}
                  onCheckedChange={(checked) => setFormState({...formState, underline: checked})}
              />
              {t('brandKit.underline')}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Switch
                  checked={formState.strikethrough}
                  onCheckedChange={(checked) => setFormState({...formState, strikethrough: checked})}
              />
              {t('brandKit.strikethrough')}
            </label>
          </div>
          
          {/* Font Preview */}
          <div style={{marginTop: '20px', marginBottom: '20px'}}>
            <div style={{marginBottom: '8px', fontWeight: 'bold'}}>{t('brandKit.preview')}:</div>
            <div
                style={{
                  ...previewStyle(formState),
                  lineHeight: formState.lineHeight,
                  padding: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  backgroundColor: '#f9f9f9',
                  color: '#333',
                  width: '100%'
                }}
            >
              {t('brandKit.fontPreviewText')}
            </div>
          </div>
          
          <BrandKitModalActions
              onCancel={handleCancel}
              onSave={handleSaveFont}
              isLoading={isLoading}
              isEditing={!!editingFont}
              saveDisabled={!formState.name || !formState.fontFamily}
          />
        </BrandKitModal>
        
        {/* Delete Confirmation */}
        <BrandKitDeleteAlert
            isOpen={!!isDeleting}
            onCancel={() => setIsDeleting(null)}
            onConfirm={handleConfirmDelete}
            itemName={isDeleting?.name}
            confirmationMessage={t('brandKit.deleteFontConfirmation')}
            loading={isLoading}
        />
      </>
  );
});