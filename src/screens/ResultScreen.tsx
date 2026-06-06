import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, spacing, borderRadius, typography, shadows } from '../theme';
import { RootStackParamList } from '../types';

type ResultScreenRouteProp = RouteProp<RootStackParamList, 'Result'>;
type ResultScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

export const ResultScreen: React.FC = () => {
  const navigation = useNavigation<ResultScreenNavigationProp>();
  const route = useRoute<ResultScreenRouteProp>();
  const { result } = route.params;

  const confidencePercentage = Math.round(result.match_confidence * 100);

  const getConfidenceColor = (): string => {
    if (confidencePercentage >= 90) return colors.success;
    if (confidencePercentage >= 70) return colors.warning;
    return colors.error;
  };

  const getTypeLabel = (): string => {
    return result.type === 'tv' ? 'TV Show' : 'Movie';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Result</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Poster */}
        <View style={styles.posterContainer}>
          {result.poster_url ? (
            <Image
              source={{ uri: result.poster_url }}
              style={styles.poster}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.poster, styles.posterPlaceholder]}>
              <Text style={styles.posterPlaceholderText}>
                {result.title.charAt(0)}
              </Text>
            </View>
          )}
        </View>

        {/* Title and Type */}
        <Text style={styles.title}>{result.title}</Text>
        
        <View style={styles.metaRow}>
          <View style={styles.typeTag}>
            <Text style={styles.typeTagText}>{getTypeLabel()}</Text>
          </View>
          <View style={styles.methodTag}>
            <Text style={styles.methodTagText}>
              {result.type_of_identification === 'audio'
                ? '🎙 Audio Identified'
                : '📷 Visual Identified'}
            </Text>
          </View>
        </View>

        {/* Confidence */}
        <View style={styles.confidenceContainer}>
          <View style={styles.confidenceHeader}>
            <Text style={styles.confidenceLabel}>Match Confidence</Text>
            <Text
              style={[
                styles.confidenceValue,
                { color: getConfidenceColor() },
              ]}
            >
              {confidencePercentage}%
            </Text>
          </View>
          <View style={styles.confidenceBar}>
            <View
              style={[
                styles.confidenceFill,
                {
                  width: `${confidencePercentage}%`,
                  backgroundColor: getConfidenceColor(),
                },
              ]}
            />
          </View>
        </View>

        {/* Description */}
        {result.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionLabel}>Description</Text>
            <Text style={styles.description}>{result.description}</Text>
          </View>
        )}

        {/* Additional Info */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>TMDB ID</Text>
            <Text style={styles.infoValue}>{result.tmdb_id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Type</Text>
            <Text style={styles.infoValue}>{result.type.toUpperCase()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Identified At</Text>
            <Text style={styles.infoValue}>
              {new Date(result.created_at).toLocaleString()}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.identifyAgainButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.identifyAgainText}>Identify Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  backButtonText: {
    ...typography.body,
    color: colors.primary,
  },
  headerTitle: {
    ...typography.h3,
  },
  headerSpacer: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  posterContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  poster: {
    width: width * 0.6,
    height: width * 0.9,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surfaceLight,
    ...shadows.large,
  },
  posterPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  posterPlaceholderText: {
    fontSize: 64,
    color: colors.textMuted,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  typeTag: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  typeTagText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  methodTag: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  methodTagText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  confidenceContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  confidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  confidenceLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  confidenceValue: {
    ...typography.h3,
  },
  confidenceBar: {
    height: 8,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  descriptionContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  descriptionLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.text,
    lineHeight: 24,
  },
  infoContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  infoValue: {
    ...typography.bodySmall,
    color: colors.text,
  },
  actions: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  identifyAgainButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  identifyAgainText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
});