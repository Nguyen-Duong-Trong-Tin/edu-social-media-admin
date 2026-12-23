<template>
  <div class="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-10">
    <div class="mb-8 flex flex-col items-center gap-1">
      <div class="mb-3 rounded-xl bg-[#1877F2] p-3">
        <GraduationCap class="size-8 text-white" aria-hidden="true" />
      </div>
      <h1 class="text-2xl font-bold text-neutral-900">EduSocial</h1>
      <p class="text-sm text-neutral-500">Đăng nhập trang quản trị</p>
    </div>

    <form class="flex flex-col gap-4" @submit.prevent="login">
      <FormField v-slot="{ id }" label="Tên đăng nhập">
        <Input :id="id" v-model="userName" class="h-10" required autofocus autocomplete="username" />
      </FormField>

      <FormField v-slot="{ id }" label="Mật khẩu">
        <div class="relative">
          <Input :id="id" v-model="password" class="h-10 pr-10" required autocomplete="current-password"
            :type="isPasswordShown ? 'text' : 'password'" />
          <button type="button" class="absolute inset-y-0 right-0 px-3 text-neutral-500 hover:text-neutral-800"
            :aria-label="isPasswordShown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="isPasswordShown = !isPasswordShown">
            <component :is="isPasswordShown ? EyeOff : Eye" class="size-4" />
          </button>
        </div>
      </FormField>

      <p v-if="error" role="alert" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{{ error }}</p>

      <Button type="submit" class="mt-2 h-10" :disabled="isLoading">
        <LoaderCircle v-if="isLoading" class="size-4 animate-spin" aria-hidden="true" /> Đăng nhập
      </Button>
      <p class="text-center text-xs text-neutral-500">Quên mật khẩu? Hãy nhờ một quản trị viên khác đặt lại giúp bạn.</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Eye, EyeOff, GraduationCap, LoaderCircle } from 'lucide-vue-next';

import { loginAuthApi } from '@/apis/auth';
import FormField from '@/components/common/FormField.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getErrorMessage } from '@/utils/errorMessage';
import { safeRedirect, saveSession } from '@/utils/session';

const route = useRoute();
const router = useRouter();

const userName = ref('');
const password = ref('');
const isPasswordShown = ref(false);
const isLoading = ref(false);
const error = ref('');

const login = async () => {
  if (isLoading.value) return;
  isLoading.value = true;
  error.value = '';
  try {
    const { data } = await loginAuthApi({ userName: userName.value.trim(), password: password.value });
    saveSession(data.accessToken, data.refreshToken);
    // The layout then loads the account with its permissions
    await router.push(safeRedirect(route.query.redirect));
  } catch (cause) {
    error.value = getErrorMessage(cause);
  } finally {
    isLoading.value = false;
  }
};
</script>
