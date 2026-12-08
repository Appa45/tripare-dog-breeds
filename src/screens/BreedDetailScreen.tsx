
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  useWindowDimensions,
  Share,
  StyleSheet,
} from 'react-native';

import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';

import {useStore} from '../store';
import {arr, obj, str, traits} from '../model';
import {useColors} from '../ui/theme';
import {s} from '../ui/styles';

import type {Routes} from '../navigation/types';

import {
  label,
  imageUrl,
  format,
} from '../utils/formatters';

import Photo from '../components/Photo';
import T from '../components/T';
import Chip from '../components/Chip';

type Tab = 'Overview' | 'Traits' | 'Gallery';

const TABS: Tab[] = ['Overview', 'Traits', 'Gallery'];

type Props = NativeStackScreenProps<Routes, 'Detail'>;

export default function BreedDetailScreen({route}: Props) {
  const c = useColors();

  const breedId = route.params.id;

  const b = useStore(state => state.breeds[breedId]);
  const groups = useStore(state => state.groups);

  const [tab, setTab] = useState<Tab>('Overview');
  const [index, setIndex] = useState(0);

  const galleryRef = useRef<ScrollView>(null);
  const thumbnailRef = useRef<ScrollView>(null);

  const {width} = useWindowDimensions();

  const [galleryWidth, setGalleryWidth] = useState(
    Math.max(1, width - 32),
  );

  const images = arr(b?.attributes.images);

  const selectedIndex = Math.max(
    0,
    Math.min(index, images.length - 1),
  );

  const selectedImage = obj(images[selectedIndex]);

  // Fetch breed details.
  useEffect(() => {
    void useStore.getState().detail(breedId);

    setIndex(0);
    setTab('Overview');
  }, [breedId]);

  // Reset the selection if the image collection changes.
  useEffect(() => {
    setIndex(current =>
      Math.max(0, Math.min(current, images.length - 1)),
    );
  }, [images.length]);

  // Keep the selected image aligned when screen width changes.
  useEffect(() => {
    if (tab === 'Gallery') {
      galleryRef.current?.scrollTo({
        x: selectedIndex * galleryWidth,
        animated: false,
      });
    }
  }, [galleryWidth, tab, selectedIndex]);

  // Update thumbnail position.
  const scrollThumbnail = (imageIndex: number) => {
    thumbnailRef.current?.scrollTo({
      x: Math.max(0, imageIndex * 77 - galleryWidth / 2 + 38),
      animated: true,
    });
  };

  // Select an image using thumbnail, arrow or indicator.
  const selectImage = (imageIndex: number) => {
    if (imageIndex < 0 || imageIndex >= images.length) {
      return;
    }

    setIndex(imageIndex);

    galleryRef.current?.scrollTo({
      x: imageIndex * galleryWidth,
      y: 0,
      animated: true,
    });

    scrollThumbnail(imageIndex);
  };

  // Handle horizontal gallery swiping.
  const handleGallerySwipe = (offset: number) => {
    const nextIndex = Math.max(
      0,
      Math.min(
        Math.round(offset / galleryWidth),
        images.length - 1,
      ),
    );

    setIndex(nextIndex);
    scrollThumbnail(nextIndex);
  };

  // Handle tab navigation.
  const handleTabChange = (nextTab: Tab) => {
    if (nextTab === tab) {
      return;
    }

    setIndex(0);
    setTab(nextTab);
  };

  // Share breed information.
  const handleShare = async () => {
    if (!b) {
      return;
    }

    try {
      await Share.share({
        title: b.name,
        message: `${b.name}\n\n${str(
          b.attributes.description,
        )}`,
      });
    } catch {
      // Sharing cancelled or unavailable.
    }
  };

  if (!b) {
    return (
      <SafeAreaView
        style={[
          styles.emptyContainer,
          {backgroundColor: c.bg},
        ]}>
        <T bold>Breed unavailable</T>
        <T small>
          Breed information is not currently available.
        </T>
      </SafeAreaView>
    );
  }

  const a = b.attributes;

  const cards = [
    ['Life span', a.life ?? a.life_span],
    ['Origin', a.origin],
    ['Weight (male)', obj(a.weight).male],
    ['Weight (female)', obj(a.weight).female],
    ['Height (male)', obj(a.height).male],
    ['Height (female)', obj(a.height).female],
  ] as const;

  // ==============================
  // OVERVIEW TAB
  // ==============================

  const renderOverview = () => (
    <>
      <T bold>About</T>

      <T>
        {str(a.description) || 'Description unavailable'}
      </T>

      <View style={s.wrap}>
        {cards.map(([key, value]) => (
          <View
            key={key}
            style={[
              styles.infoCard,
              {backgroundColor: c.soft},
            ]}>
            <T small>{key}</T>
            <T bold>{format(value)}</T>
          </View>
        ))}
      </View>

      {[
        'other_names',
        'kennel_clubs',
        'hypoallergenic',
      ].map(key => (
        <View
          key={key}
          style={[
            styles.sectionCard,
            {backgroundColor: c.card},
          ]}>
          <T bold>{label(key)}</T>
          <T>{format(a[key])}</T>
        </View>
      ))}
    </>
  );

  // ==============================
  // TRAITS TAB
  // ==============================

  const renderTraits = () => (
    <>
      <T bold>Trait scores</T>

      <T small>
        Scores shown on a 1–5 scale; exercise in minutes.
      </T>

      {traits.map(key => {
        const value = obj(a.traits)[key] ?? a[key];

        const max =
          key === 'exercise_minutes' ? 120 : 5;

        const percentage =
          typeof value === 'number'
            ? Math.min(
                100,
                Math.max(0, (value / max) * 100),
              )
            : 0;

        return (
          <View key={key} style={styles.traitContainer}>
            <View style={s.line}>
              <View style={{flex: 1}}>
                <T>{label(key)}</T>
              </View>

              <T bold>
                {typeof value === 'number'
                  ? `${value}${
                      key === 'exercise_minutes'
                        ? ' min'
                        : '/5'
                    }`
                  : 'Unavailable'}
              </T>
            </View>

            {typeof value === 'number' && (
              <View
                style={[
                  styles.progressTrack,
                  {backgroundColor: c.border},
                ]}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      backgroundColor: c.primary,
                      width: `${percentage}%`,
                    },
                  ]}
                />
              </View>
            )}
          </View>
        );
      })}

      <View
        style={[
          styles.sectionCard,
          {backgroundColor: c.card},
        ]}>
        <T bold>Temperament</T>
        <T>{format(a.temperament)}</T>
      </View>
    </>
  );

  // ==============================
  // GALLERY TAB
  // ==============================

  const renderGallery = () => (
    <>
      <View style={s.line}>
        <View style={{flex: 1}}>
          <T bold>Photo Gallery</T>
        </View>

        {images.length > 0 && (
          <T small>
            {selectedIndex + 1}/{images.length}
          </T>
        )}
      </View>

      {images.length > 0 ? (
        <>
          {/* Main gallery preview */}
          <View
            onLayout={event => {
              setGalleryWidth(
                Math.max(
                  1,
                  event.nativeEvent.layout.width,
                ),
              );
            }}
            style={styles.galleryContainer}>

            <ScrollView
              ref={galleryRef}
              horizontal
              pagingEnabled
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              onMomentumScrollEnd={event => {
                handleGallerySwipe(
                  event.nativeEvent.contentOffset.x,
                );
              }}>

              {images.map((image, i) => (
                <View
                  key={`preview-${i}`}
                  style={{width: galleryWidth}}>
                  <Photo
                    uri={imageUrl(image, 'medium')}
                    height={260}
                  />
                </View>
              ))}
            </ScrollView>

            {/* Previous image button */}
            {selectedIndex > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous image"
                onPress={() =>
                  selectImage(selectedIndex - 1)
                }
                style={[
                  styles.arrowButton,
                  styles.leftArrow,
                ]}>
                <Text style={styles.arrowText}>‹</Text>
              </Pressable>
            )}

            {/* Next image button */}
            {selectedIndex < images.length - 1 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next image"
                onPress={() =>
                  selectImage(selectedIndex + 1)
                }
                style={[
                  styles.arrowButton,
                  styles.rightArrow,
                ]}>
                <Text style={styles.arrowText}>›</Text>
              </Pressable>
            )}

            {/* Image counter */}
            <View style={styles.imageCounter}>
              <Text style={styles.counterText}>
                {selectedIndex + 1} / {images.length}
              </Text>
            </View>
          </View>

          {/* Image position indicators */}
          <View style={styles.indicatorContainer}>
            {images.map((_, i) => (
              <Pressable
                key={`indicator-${i}`}
                accessibilityRole="button"
                accessibilityLabel={`Show image ${i + 1}`}
                accessibilityState={{
                  selected: selectedIndex === i,
                }}
                hitSlop={6}
                onPress={() => selectImage(i)}
                style={[
                  styles.indicator,
                  {
                    width: selectedIndex === i ? 22 : 8,
                    backgroundColor:
                      selectedIndex === i
                        ? c.primary
                        : c.border,
                  },
                ]}
              />
            ))}
          </View>

          {/* Clickable thumbnails */}
          <ScrollView
            ref={thumbnailRef}
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={
              styles.thumbnailContainer
            }>

            {images.map((image, i) => (
              <Pressable
                key={`thumbnail-${i}`}
                accessibilityRole="button"
                accessibilityLabel={`Select image ${i + 1}`}
                accessibilityState={{
                  selected: selectedIndex === i,
                }}
                onPress={() => selectImage(i)}
                style={[
                  styles.thumbnail,
                  {
                    borderColor:
                      selectedIndex === i
                        ? c.primary
                        : 'transparent',
                    opacity:
                      selectedIndex === i ? 1 : 0.65,
                  },
                ]}>
                <Photo
                  uri={imageUrl(image)}
                  width={61}
                  height={61}
                />
              </Pressable>
            ))}
          </ScrollView>

          {/* Image attribution */}
          <View
            style={[
              styles.attributionCard,
              {backgroundColor: c.soft},
            ]}>
            <T bold>Image Details</T>

            {['author', 'license', 'source'].map(key => (
              <View
                key={key}
                style={styles.attributionRow}>
                <T small>{label(key)}</T>
                <T>{format(selectedImage[key])}</T>
              </View>
            ))}
          </View>
        </>
      ) : (
        <View style={styles.emptyGallery}>
          <Photo uri="" height={200} />

          <T bold>No gallery images available</T>

          <T small>
            Images will appear when available from the API.
          </T>
        </View>
      )}
    </>
  );

  // ==============================
  // MAIN SCREEN
  // ==============================

  return (
    <SafeAreaView
      edges={['bottom']}
      style={{
        flex: 1,
        backgroundColor: c.bg,
      }}>

      <ScrollView
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>

        {/* Breed header */}
        {tab === 'Overview' && (
          <>
            <Photo
              uri={imageUrl(images[0], 'medium')}
              height={240}
            />

            <View style={s.line}>
              <View style={styles.breedTitleContainer}>
                <Text
                  style={[
                    styles.breedTitle,
                    {color: c.text},
                  ]}>
                  {b.name}
                </Text>

                <T small>
                  {groups[b.group] || b.group}
                </T>
              </View>

              <Chip
                title="Share"
                onPress={() => void handleShare()}
              />
            </View>
          </>
        )}

        {/* Tab navigation */}
        <View
          style={[
            styles.tabContainer,
            {backgroundColor: c.card},
          ]}>

          {TABS.map(item => (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{
                selected: tab === item,
              }}
              onPress={() => handleTabChange(item)}
              style={[
                styles.tabButton,
                {
                  backgroundColor:
                    tab === item ? c.soft : c.card,
                },
              ]}>
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      tab === item ? c.primary : c.muted,
                  },
                ]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Selected tab content */}
        {tab === 'Overview' && renderOverview()}

        {tab === 'Traits' && renderTraits()}

        {tab === 'Gallery' && renderGallery()}

      </ScrollView>
    </SafeAreaView>
  );
}

// ==============================
// SCREEN STYLES
// ==============================

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 30,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
  },

  breedTitleContainer: {
    flex: 1,
    gap: 6,
  },

  breedTitle: {
    fontSize: 28,
    fontWeight: '900',
  },

  tabContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    borderRadius: 14,
    gap: 4,
  },

  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },

  infoCard: {
    width: '48%',
    padding: 14,
    borderRadius: 14,
    gap: 7,
  },

  sectionCard: {
    padding: 14,
    borderRadius: 14,
    gap: 8,
  },

  traitContainer: {
    gap: 8,
    paddingVertical: 6,
  },

  progressTrack: {
    height: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },

  progressBar: {
    height: 8,
    borderRadius: 8,
  },

  galleryContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },

  arrowButton: {
    position: 'absolute',
    top: 110,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  leftArrow: {
    left: 12,
  },

  rightArrow: {
    right: 12,
  },

  arrowText: {
    color: '#FFFFFF',
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '600',
  },

  imageCounter: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  counterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },

  indicatorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },

  indicator: {
    height: 8,
    borderRadius: 8,
  },

  thumbnailContainer: {
    gap: 8,
    paddingVertical: 4,
  },

  thumbnail: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 2,
  },

  attributionCard: {
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },

  attributionRow: {
    gap: 4,
  },

  emptyGallery: {
    alignItems: 'center',
    gap: 12,
  },
});
