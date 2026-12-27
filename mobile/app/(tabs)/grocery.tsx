/**
 * Grocery screen - Shopping list from meal plan.
 */

import { useQueryClient } from '@tanstack/react-query';
import { Text, View } from 'react-native';
import { GroceryListView } from '@/components/GroceryListView';
import {
  AddItemCard,
  EmptyGroceryState,
  GroceryHeader,
  StatsCard,
  StoreChips,
} from '@/components/grocery';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ScreenLayout } from '@/components/ScreenLayout';
import { GroceryListSkeleton } from '@/components/Skeleton';
import { showNotification } from '@/lib/alert';
import {
  useFocusedSyncPolling,
  useSyncHealth,
} from '@/lib/hooks/use-sync-polling';
import { useGroceryScreen } from '@/lib/hooks/useGroceryScreen';
import { useTranslation } from '@/lib/i18n';
import { useSettings } from '@/lib/settings-context';
import { refreshAllFromServer } from '@/lib/sync/poll-sync-status';
import { fontSize, spacing, useTheme } from '@/lib/theme';

export default function GroceryScreen() {
  const { t } = useTranslation();
  useFocusedSyncPolling();
  const { groceryStores, activeStoreId, setActiveStoreId } = useSettings();
  const {
    isLoading,
    hasLoadedOnce,
    showAddItem,
    setShowAddItem,
    deleteMode,
    reorderMode,
    newItemText,
    setNewItemText,
    totalItems,
    hiddenAtHomeCount,
    hiddenAtHomeItems,
    itemsToBuy,
    checkedItemsToBuy,
    uncheckedItems,
    pickedItems,
    deleteSelection,
    mealPlanItemNames,
    manualItemNames,
    handleItemToggle,
    handleItemRename,
    handleAddItem,
    toggleDeleteItem,
    handleToggleAddItem,
    handleToggleDeleteMode,
    handleToggleReorderMode,
    handleReorder,
    handleClearPicked,
    handleDeleteSelected,
    setDeleteSelection,
    filterOutItemsAtHome,
  } = useGroceryScreen();

  const { borderRadius, colors, fonts } = useTheme();
  const queryClient = useQueryClient();
  const syncHealth = useSyncHealth();
  const syncFailedText = syncHealth.failing
    ? syncHealth.lastSyncedAt
      ? t('grocery.syncFailedSince', {
          time: new Date(syncHealth.lastSyncedAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        })
      : t('grocery.syncFailed')
    : null;
  const handleRefresh = async () => {
    try {
      await refreshAllFromServer(queryClient);
    } catch {
      showNotification(t('common.error'), t('grocery.refreshFailed'));
    }
  };

  if (isLoading && !hasLoadedOnce) {
    return (
      <ScreenLayout>
        <GroceryHeader />
        <GroceryListSkeleton />
      </ScreenLayout>
    );
  }

  const subtitle =
    itemsToBuy === 0
      ? t('grocery.noItemsYet')
      : t('grocery.itemsProgress', {
          checked: checkedItemsToBuy,
          total: itemsToBuy,
        });

  return (
    <ScreenLayout>
      <ScreenHeader
        title={t('grocery.thisWeeksShopping')}
        subtitle={subtitle}
        variant="large"
      >
        <View
          style={{
            paddingHorizontal: spacing.xl,
            paddingBottom: spacing.md,
          }}
        >
          <StoreChips
            stores={groceryStores}
            activeStoreId={activeStoreId}
            onSelect={setActiveStoreId}
          />
          <StatsCard
            itemsToBuy={itemsToBuy}
            checkedItemsToBuy={checkedItemsToBuy}
            totalItems={totalItems}
            hiddenAtHomeCount={hiddenAtHomeCount}
            hiddenAtHomeItems={hiddenAtHomeItems}
            showAddItem={showAddItem}
            deleteMode={deleteMode}
            reorderMode={reorderMode}
            deleteSelection={deleteSelection}
            mealPlanItemNames={mealPlanItemNames}
            manualItemNames={manualItemNames}
            onToggleAddItem={handleToggleAddItem}
            onToggleDeleteMode={handleToggleDeleteMode}
            onToggleReorderMode={handleToggleReorderMode}
            onSelectionChange={setDeleteSelection}
            onDeleteSelected={handleDeleteSelected}
          />

          {showAddItem && (
            <AddItemCard
              newItemText={newItemText}
              onChangeText={setNewItemText}
              onSubmit={handleAddItem}
              onDismiss={() => setShowAddItem(false)}
            />
          )}
        </View>
      </ScreenHeader>

      {syncFailedText && (
        <View
          accessibilityRole="alert"
          style={{
            backgroundColor: colors.warningBg,
            borderRadius: borderRadius.md,
            marginHorizontal: spacing.xl,
            marginTop: spacing.sm,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
          }}
        >
          <Text
            style={{
              color: colors.content.body,
              fontFamily: fonts.body,
              fontSize: fontSize.sm,
            }}
          >
            {syncFailedText}
          </Text>
        </View>
      )}

      {totalItems > 0 ? (
        <GroceryListView
          uncheckedItems={uncheckedItems}
          pickedItems={pickedItems}
          deleteMode={deleteMode}
          reorderMode={reorderMode}
          deleteSelection={deleteSelection}
          onItemToggle={handleItemToggle}
          onItemRename={handleItemRename}
          onToggleDeleteItem={toggleDeleteItem}
          filterOutItems={filterOutItemsAtHome}
          onReorder={handleReorder}
          onClearPicked={handleClearPicked}
          onRefresh={handleRefresh}
        />
      ) : (
        <EmptyGroceryState
          title={t('grocery.emptyList')}
          subtitle={t('grocery.goToMealPlan')}
        />
      )}
    </ScreenLayout>
  );
}
