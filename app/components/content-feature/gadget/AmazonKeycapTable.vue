<script setup lang="ts">
const { data, pending } = useLazyAsyncData("key-caps", () => queryCollection("keyCaps").all());

const UNKNOWN_LABEL = "不明";

// CSV では不明・該当なしを「-」「？」・空欄で表している
const normalize = (value?: string | null) => {
    return !value || value === "-" || value === "？" ? "" : value;
};

const keycaps = computed(() => {
    const sortedKeycaps = [...(data.value ?? [])].sort((a, b) => {
        if (a.manufacturer === b.manufacturer) return 0;
        return a.manufacturer < b.manufacturer ? -1 : 1;
    });

    return sortedKeycaps.map((keycap) => ({
        asin: keycap.asin,
        image: keycap.image,
        name: keycap.name,
        manufacturer: keycap.manufacturer,
        material: normalize(keycap.material),
        shape: normalize(keycap.shape),
        printing: normalize(keycap.printing),
        concept: normalize(keycap.concept),
        notes: normalize(keycap.notes),
        keyCount: Number(normalize(keycap.key_count)) || null,
        url: `https://www.amazon.co.jp/dp/${keycap.asin}/?tag=${AMAZON_ASSOCIATE_ID}`,
    }));
});

const SELECT_FILTERS = [
    { key: "manufacturer", label: "メーカー" },
    { key: "material", label: "素材" },
    { key: "shape", label: "形状" },
    { key: "printing", label: "印字方式" },
] as const;

const createEmptyFilters = () => ({
    manufacturer: "",
    material: "",
    shape: "",
    printing: "",
    minKeyCount: "" as number | "",
});

const filters = ref(createEmptyFilters());
const id = useId();

const selectFilters = computed(() => {
    return SELECT_FILTERS.map((filter) => ({
        ...filter,
        options: [...new Set(keycaps.value.map((keycap) => keycap[filter.key]))].filter(Boolean),
    }));
});

// キー数が1件も登録されていない間は、絞り込みと列を表示しない
const hasKeyCount = computed(() => keycaps.value.some((keycap) => keycap.keyCount));

const filteredKeycaps = computed(() => {
    const { minKeyCount } = filters.value;

    return keycaps.value.filter((keycap) => {
        return (
            SELECT_FILTERS.every(
                ({ key }) => !filters.value[key] || keycap[key] === filters.value[key]
            ) &&
            (!minKeyCount || (keycap.keyCount ?? 0) >= minKeyCount)
        );
    });
});

const resetFilters = () => {
    filters.value = createEmptyFilters();
};
</script>

<template>
    <div class="my-16 flex flex-col gap-4">
        <p :id="`${id}-title`" class="font-bold">Amazonで購入できるオススメのキーキャップ一覧</p>
        <div v-if="pending">
            <div class="loading loading-spinner mx-auto my-8 block text-primary"></div>
        </div>
        <template v-else>
            <div role="search">
                <form class="grid grid-cols-2 gap-3 md:grid-cols-4" @submit.prevent>
                    <div
                        v-for="filter in selectFilters"
                        :key="filter.key"
                        class="flex flex-col gap-1"
                    >
                        <label :for="`${id}-${filter.key}`" class="text-sm">
                            {{ filter.label }}
                        </label>
                        <select
                            :id="`${id}-${filter.key}`"
                            v-model="filters[filter.key]"
                            :name="filter.key"
                            class="select select-sm w-full"
                        >
                            <option value="">すべて</option>
                            <option v-for="option in filter.options" :key="option" :value="option">
                                {{ option }}
                            </option>
                        </select>
                    </div>
                    <div v-if="hasKeyCount" class="flex flex-col gap-1">
                        <label :for="`${id}-key-count`" class="text-sm">キー数（以上）</label>
                        <input
                            :id="`${id}-key-count`"
                            v-model.number="filters.minKeyCount"
                            type="number"
                            name="minKeyCount"
                            min="0"
                            class="input input-sm w-full"
                            placeholder="例：104"
                        />
                    </div>
                </form>
            </div>
            <div class="flex items-center justify-between">
                <p class="text-sm" role="status">
                    {{ keycaps.length }}件中 {{ filteredKeycaps.length }}件
                </p>
                <button type="button" class="btn btn-sm" @click="resetFilters()">
                    条件をリセット
                </button>
            </div>
            <div
                v-if="filteredKeycaps.length > 0"
                class="max-h-[72rem] overflow-auto"
                tabindex="0"
                role="region"
                :aria-labelledby="`${id}-title`"
            >
                <table class="table table-pin-rows table-xs text-nowrap">
                    <thead>
                        <tr>
                            <th>画像</th>
                            <th>メーカー</th>
                            <th>商品名</th>
                            <th v-if="hasKeyCount">キー数</th>
                            <th>素材</th>
                            <th>形状</th>
                            <th>印字</th>
                            <th>コンセプト</th>
                            <th>備考</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="keycap in filteredKeycaps" :key="keycap.asin">
                            <td>
                                <div class="flex flex-col place-content-center items-center gap-1">
                                    <a :href="keycap.url" target="_blank" rel="noopener noreferrer">
                                        <img
                                            v-if="keycap.image"
                                            :src="keycap.image"
                                            :alt="`${keycap.manufacturer} ${keycap.name}`"
                                            loading="lazy"
                                        />
                                        <span v-else class="link">商品画像を見る</span>
                                    </a>
                                    <a
                                        class="btn btn-xs hidden grow bg-[#ff9900] text-white hover:bg-[#ff9900] sm:inline-flex"
                                        :href="keycap.url"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Amazonで購入
                                    </a>
                                </div>
                            </td>
                            <td>{{ keycap.manufacturer }}</td>
                            <td>{{ keycap.name }}</td>
                            <td v-if="hasKeyCount">{{ keycap.keyCount ?? UNKNOWN_LABEL }}</td>
                            <td>{{ keycap.material || UNKNOWN_LABEL }}</td>
                            <td>{{ keycap.shape || UNKNOWN_LABEL }}</td>
                            <td>{{ keycap.printing || UNKNOWN_LABEL }}</td>
                            <td>{{ keycap.concept || "-" }}</td>
                            <td>{{ keycap.notes || "-" }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p v-else class="my-8 text-center">条件に合うキーキャップが見つかりませんでした</p>
        </template>
    </div>
</template>
