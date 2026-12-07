import { router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    let page: ReturnType<typeof usePage> | null = null;
    try {
        page = usePage();
    } catch {
        page = null;
    }

    const flash = page?.props?.flash as { success?: string; error?: string } | undefined;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    useEffect(() => {
        return router.on('flash', (event) => {
            const detailFlash = (event as CustomEvent).detail?.flash;
            const data = detailFlash?.toast as FlashToast | undefined;

            if (!data) {
                return;
            }

            toast[data.type](data.message);
        });
    }, []);
}
