<script setup lang="ts">
const { data, pending } = await useAsyncData("key-switch", () =>
    queryCollection("keySwitch").all()
);

const switches = computed(() => data.value ?? []);

const manufacturers = computed(() =>
    [...new Set(switches.value.map((item) => item.manufacturer))].sort()
);

const keyword = ref("");
const manufacturerFilter = ref("");
const sensorFilter = ref("");
const typeFilter = ref("");
const minForce = ref<number | "">("");
const maxForce = ref<number | "">("");
const silentOnly = ref(false);
const sortKey = ref<"" | "actuationForce" | "totalTravel">("");
const sortAsc = ref(true);

const filteredSwitches = computed(() => {
    const filtered = switches.value.filter((item) => {
        const force = item.actuationForce;
        if (
            keyword.value &&
            !item.name.toLowerCase().includes(keyword.value.trim().toLowerCase())
        ) {
            return false;
        }
        if (manufacturerFilter.value && item.manufacturer !== manufacturerFilter.value) {
            return false;
        }
        if (sensorFilter.value && item.sensor !== sensorFilter.value) return false;
        if (typeFilter.value && item.type !== typeFilter.value) return false;
        if (silentOnly.value && !item.silent) return false;
        // 荷重で絞り込むときは、荷重が不明なスイッチを除外する
        if (minForce.value !== "" && !(force && force >= minForce.value)) return false;
        if (maxForce.value !== "" && !(force && force <= maxForce.value)) return false;
        return true;
    });

    const key = sortKey.value;
    if (!key) return filtered;

    return filtered.sort((a, b) => {
        const x = a[key];
        const y = b[key];
        // 値が不明なものは常に末尾にする
        if (!x || !y) return Number(!x) - Number(!y);
        return sortAsc.value ? x - y : y - x;
    });
});

const toggleSort = (key: "actuationForce" | "totalTravel") => {
    sortAsc.value = sortKey.value === key ? !sortAsc.value : true;
    sortKey.value = key;
};

const sortMark = (key: string) => {
    if (sortKey.value !== key) return "↕";
    return sortAsc.value ? "↑" : "↓";
};

// ASIN があれば商品ページ、なければ検索結果にリンクする
const amazonUrl = (item: { manufacturer: string; name: string; asin?: string }) =>
    item.asin
        ? `https://www.amazon.co.jp/dp/${item.asin}/?tag=${AMAZON_ASSOCIATE_ID}`
        : `https://www.amazon.co.jp/s?k=${encodeURIComponent(`${item.manufacturer} ${item.name} スイッチ`)}&tag=${AMAZON_ASSOCIATE_ID}`;
</script>

<template>
    <div class="my-8 flex flex-col gap-4">
        <p class="font-bold">キースイッチ一覧</p>

        <div class="grid grid-cols-2 gap-2 md:grid-cols-4">
            <input
                v-model="keyword"
                type="search"
                class="input input-sm w-full"
                placeholder="スイッチ名で検索"
                aria-label="スイッチ名で検索"
            />
            <select
                v-model="manufacturerFilter"
                class="select select-sm w-full"
                aria-label="メーカー"
            >
                <option value="">すべてのメーカー</option>
                <option v-for="name in manufacturers" :key="name" :value="name">{{ name }}</option>
            </select>
            <select v-model="sensorFilter" class="select select-sm w-full" aria-label="方式">
                <option value="">すべての方式</option>
                <option value="メカニカル">メカニカル</option>
                <option value="磁気">磁気</option>
                <option value="光学">光学</option>
            </select>
            <select v-model="typeFilter" class="select select-sm w-full" aria-label="タイプ">
                <option value="">すべてのタイプ</option>
                <option value="リニア">リニア</option>
                <option value="タクタイル">タクタイル</option>
                <option value="クリッキー">クリッキー</option>
            </select>
            <input
                v-model.number="minForce"
                type="number"
                min="0"
                class="input input-sm w-full"
                placeholder="荷重の下限 (gf)"
                aria-label="荷重の下限"
            />
            <input
                v-model.number="maxForce"
                type="number"
                min="0"
                class="input input-sm w-full"
                placeholder="荷重の上限 (gf)"
                aria-label="荷重の上限"
            />
            <label class="label cursor-pointer gap-2">
                <input v-model="silentOnly" type="checkbox" class="checkbox checkbox-sm" />
                静音のみ
            </label>
        </div>

        <div v-if="pending">
            <div class="loading loading-spinner mx-auto my-8 block text-primary"></div>
        </div>
        <template v-else>
            <p class="text-sm">{{ filteredSwitches.length }}件 / 全{{ switches.length }}件</p>
            <div class="max-h-[768px] overflow-auto">
                <table class="table table-pin-rows table-xs text-nowrap">
                    <thead>
                        <tr>
                            <th>画像</th>
                            <th>スイッチ</th>
                            <th>方式</th>
                            <th>タイプ</th>
                            <th>
                                <button
                                    class="cursor-pointer"
                                    @click="toggleSort('actuationForce')"
                                >
                                    荷重 {{ sortMark("actuationForce") }}
                                </button>
                            </th>
                            <th>底打ち</th>
                            <th>作動点</th>
                            <th>
                                <button class="cursor-pointer" @click="toggleSort('totalTravel')">
                                    ストローク {{ sortMark("totalTravel") }}
                                </button>
                            </th>
                            <th>静音</th>
                            <th>備考</th>
                            <th>リンク</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="item in filteredSwitches"
                            :key="`${item.manufacturer}${item.name}`"
                        >
                            <td>
                                <a
                                    v-if="item.image"
                                    :href="amazonUrl(item)"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <img
                                        :src="item.image"
                                        :alt="`${item.manufacturer} ${item.name}`"
                                        class="size-16 max-w-none object-contain"
                                        loading="lazy"
                                    />
                                </a>
                                <span v-else>-</span>
                            </td>
                            <td>
                                <span class="block text-slate-500">{{ item.manufacturer }}</span>
                                <span class="font-bold">{{ item.name }}</span>
                            </td>
                            <td>{{ item.sensor }}</td>
                            <td>{{ item.type || "-" }}</td>
                            <td>{{ item.actuationForce ? `${item.actuationForce}gf` : "-" }}</td>
                            <td>{{ item.bottomOutForce ? `${item.bottomOutForce}gf` : "-" }}</td>
                            <td>{{ item.preTravel ? `${item.preTravel}mm` : "-" }}</td>
                            <td>{{ item.totalTravel ? `${item.totalTravel}mm` : "-" }}</td>
                            <td>{{ item.silent || "-" }}</td>
                            <td>{{ item.note }}</td>
                            <td>
                                <a
                                    :href="item.sourceUrl"
                                    class="link mr-2"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >仕様</a
                                >
                                <a
                                    :href="amazonUrl(item)"
                                    class="link"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >Amazon</a
                                >
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>
        <div class="self-end">
            <span class="text-sm text-slate-500">PR</span>
        </div>
    </div>
</template>
