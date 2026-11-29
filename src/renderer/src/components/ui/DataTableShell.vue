<template>
  <div class="space-y-5">
    <!-- Toolbar card -->
    <Card class="animate-rise">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between p-5">
        <div class="flex items-center gap-3">
          <div>
            <h2 class="text-xl font-black tracking-tight text-foreground">
              <span>{{ title }}</span>
              <span v-if="accent" class="text-primary-solid">&nbsp;{{ accent }}</span>
            </h2>
            <p v-if="subtitle" class="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
              {{ subtitle }}
            </p>
          </div>
          <Badge v-if="count !== null && count !== undefined" variant="solid">
            {{ Number(count).toLocaleString() }} {{ countLabel }}
          </Badge>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <slot name="filters" />
          <div v-if="!hideSearch" class="relative">
            <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              :model-value="search"
              :placeholder="searchPlaceholder"
              class="h-9 w-64 pl-9 text-sm"
              @update:model-value="$emit('update:search', $event)"
            />
          </div>
          <slot name="actions" />
        </div>
      </div>
    </Card>

    <!-- Table card -->
    <Card class="overflow-hidden animate-rise" style="animation-delay: 80ms">
      <div class="overflow-x-auto custom-scrollbar" :style="maxHeight ? { maxHeight } : undefined">
        <table class="w-full border-separate border-spacing-0 text-sm">
          <thead class="sticky top-0 z-20">
            <tr>
              <slot name="head" />
            </tr>
          </thead>
          <tbody>
            <slot name="body" />
            <tr v-if="empty">
              <td :colspan="colspan" class="px-5 py-12 text-center text-muted-foreground">
                <slot name="empty">No records found.</slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pageCount" class="flex items-center justify-between border-t border-hair px-5 py-3">
        <span class="text-[11px] font-bold uppercase text-muted-foreground tracking-widest">
          Page {{ page }} of {{ pageCount || 1 }}
          <span v-if="total !== null && total !== undefined" class="normal-case font-semibold tracking-normal">
            · {{ Number(total).toLocaleString() }} total
          </span>
        </span>
        <div class="flex gap-2">
          <Button variant="outline" size="sm" :disabled="page <= 1" @click="$emit('prev')">Prev</Button>
          <Button variant="outline" size="sm" :disabled="page >= pageCount" @click="$emit('next')">Next</Button>
        </div>
      </div>
    </Card>
  </div>
</template>

<script setup>
import { Search } from 'lucide-vue-next'
import Card from './Card.vue'
import Badge from './Badge.vue'
import Button from './Button.vue'
import Input from './Input.vue'

defineProps({
  title: { type: String, required: true },
  accent: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  count: { type: [Number, String], default: null },
  countLabel: { type: String, default: 'records' },
  search: { type: String, default: '' },
  searchPlaceholder: { type: String, default: 'Search…' },
  hideSearch: Boolean,
  page: { type: Number, default: 1 },
  pageCount: { type: Number, default: 0 },
  total: { type: [Number, String], default: null },
  empty: Boolean,
  colspan: { type: Number, default: 99 },
  maxHeight: { type: String, default: '68vh' }
})

defineEmits(['update:search', 'prev', 'next'])
</script>
