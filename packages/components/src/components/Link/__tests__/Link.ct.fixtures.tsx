/* (c) Copyright Frontify Ltd., all rights reserved. */

import { RouterProvider } from '../../RouterProvider/RouterProvider';
import { Link } from '../Link';

export const LinkWithCorrectText = ({ navigateStub }: { navigateStub: (path: string) => void }) => (
    <RouterProvider navigate={navigateStub} useHref={(path) => path}>
        <Link href="/foo">Test Link</Link>
    </RouterProvider>
);

export const CallsNavigateOnClick = ({ navigateStub }: { navigateStub: (path: string) => void }) => (
    <RouterProvider navigate={navigateStub} useHref={() => '/resolved/bar'}>
        <Link href="/bar" data-test-id="link-root">
            Navigate Link
        </Link>
    </RouterProvider>
);

export const AppliesTruncateClass = ({ navigateStub }: { navigateStub: (path: string) => void }) => (
    <RouterProvider navigate={navigateStub} useHref={() => '/resolved/truncate'}>
        <div style={{ width: 100 }}>
            <Link href="/truncate" truncate>
                Truncated Link With A Very Long Text That Should Be Truncated
            </Link>
        </div>
    </RouterProvider>
);
