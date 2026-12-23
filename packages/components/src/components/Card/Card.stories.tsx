/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    IconArrowAlignDown,
    IconCog,
    IconDotsVertical,
    IconExclamationMarkTriangle,
    IconFolder,
    IconFolderFilled,
    IconHome,
    IconIcon,
    IconImageStack,
    IconLightning,
    IconPlayCircle,
    IconSpeechBubbleEmpty,
    IconStar,
    IconTarget,
} from '@frontify/fondue-icons';
import { type Meta, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Badge, Dropdown, Tooltip } from '#/index';

import { RouterProvider } from '../RouterProvider/RouterProvider';

import {
    Card,
    CardAction,
    CardActionButton,
    CardBadges,
    CardBanner,
    CardBannerDescription,
    CardBannerIcon,
    CardBannerImage,
    CardDescription,
    CardRoot,
    CardThumbnailIcon,
    CardThumbnailImage,
    CardTitle,
    type CardActionsVisibility,
    type CardBannerFit,
    type CardBannerImagePadding,
} from './Card';

type Story = StoryObj<typeof meta>;

const meta = {
    title: 'Components/Card',
    component: CardRoot,
    tags: ['autodocs'],
    subcomponents: {
        'Card.Banner': CardBanner,
        'Card.BannerImage': CardBannerImage,
        'Card.BannerIcon': CardBannerIcon,
        'Card.BannerDescription': CardBannerDescription,
        'Card.Badges': CardBadges,
        'Card.ThumbnailImage': CardThumbnailImage,
        'Card.ThumbnailIcon': CardThumbnailIcon,
        'Card.Title': CardTitle,
        'Card.Description': CardDescription,
        'Card.Action': CardAction,
        'Card.ActionButton': CardActionButton,
    },
    argTypes: {
        href: {
            control: false,
            description: 'Navigation URL. The surface renders as a link.',
            table: { type: { summary: 'string' } },
        },
        target: {
            control: false,
            description: 'The target attribute of the link surface.',
            table: { type: { summary: 'string' } },
        },
        rel: {
            control: false,
            description: 'The rel attribute of the link surface.',
            table: { type: { summary: 'string' } },
        },
        onNavigate: {
            control: false,
            description: 'Called when the link surface is activated, before navigation.',
            table: { type: { summary: 'MouseEventHandler<HTMLAnchorElement>' } },
        },
        onClick: {
            control: false,
            description:
                'Action of a card that does not navigate. The surface renders as a button. With `onSelect` it should select the card.',
            table: { type: { summary: 'MouseEventHandler<HTMLButtonElement>' } },
        },
        onSelect: {
            control: false,
            description: 'Selection callback. Shows the checkbox, with or without a surface.',
            table: { type: { summary: 'MouseEventHandler<HTMLElement>' } },
        },
        checkboxTabIndex: {
            control: false,
            description: 'Tab index of the selection checkbox.',
            table: { type: { summary: 'number' } },
        },
    },
    parameters: {
        status: {
            type: 'released',
        },
    },
    decorators: [
        (Story) => (
            <RouterProvider
                navigate={(path: string) => alert(`Navigate to: ${path}`)}
                useHref={(path: string) => `/resolved${path}`}
            >
                <Story />
            </RouterProvider>
        ),
    ],
} satisfies Meta;
export default meta;

const singleCardDecorators: Story['decorators'] = [
    (Story) => (
        <div style={{ width: 280 }}>
            <Story />
        </div>
    ),
];

// Inline SVG logo used as the padded image source, so the story has no network dependency.
const LOGO_ICON_DATA_URI = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#4c43d6"><path d="M12 2 3 7v10l9 5 9-5V7zm0 2.31L18.18 8 12 11.69 5.82 8zM5 9.7l6 3.58v6.32l-6-3.33zm14 0v6.57l-6 3.33v-6.32z"/></svg>',
)}`;

type BannerImagePaddingControls = { padding: CardBannerImagePadding; fit: CardBannerFit };

// Story bodies are extracted into named components so `useState` runs inside a React component.
const BannerImagePaddingDemo = ({ padding, fit }: BannerImagePaddingControls) => {
    const [selected, setSelected] = useState(false);

    return (
        <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
            <Card.Banner>
                <Card.BannerImage src={LOGO_ICON_DATA_URI} alt="Logo preview" fit={fit} padding={padding} />
            </Card.Banner>

            <Card.Title>[Logo asset]</Card.Title>
            <Card.Description>{`padding="${padding}" · fit="${fit}"`}</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="More actions">
                    <IconDotsVertical size={16} />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>
    );
};

const DropTargetDemo = () => {
    const [selected, setSelected] = useState(false);

    return (
        <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)} dropTarget>
            <Card.Banner>
                <Card.BannerIcon>
                    <IconArrowAlignDown />
                </Card.BannerIcon>
            </Card.Banner>

            <Card.Title>[Drop files here]</Card.Title>
            <Card.Description>Release to move into folder</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="More actions">
                    <IconDotsVertical size={16} />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>
    );
};

const BannerImageBackgroundColorDemo = () => (
    <Card.Root href="#">
        <Card.Banner>
            <Card.BannerImage
                src={LOGO_ICON_DATA_URI}
                alt="Logo preview"
                fit="contain"
                padding="small"
                backgroundColor="#1d3a5f"
            />
        </Card.Banner>

        <Card.Title>[Logo on a dark background]</Card.Title>
        <Card.Description>{'backgroundColor="#1d3a5f"'}</Card.Description>
    </Card.Root>
);

const BannerOverlayIconDemo = () => (
    <Card.Root href="#">
        <Card.Banner>
            <Card.BannerImage src="https://picsum.photos/seed/card-video/400/225" alt="" fit="cover" />
            <Card.BannerIcon variant="overlay">
                <IconPlayCircle />
            </Card.BannerIcon>
        </Card.Banner>

        <Card.Title>[Video asset]</Card.Title>
        <Card.Description>MOV · 1:12</Card.Description>
    </Card.Root>
);

const LONG_DESCRIPTION =
    'Central home for all creative produced for the 2026 summer marketing campaign running June through August. ' +
    'This folder contains channel-ready assets across social, email, paid media, web, and print — including square ' +
    'and vertical social posts, story templates, email headers, display banners and print-ready flyers.';

const SHORT_DESCRIPTION =
    'Central home for all creative produced for the 2026 summer marketing campaign running June through August.';

type BannerDescriptionDemoProps = {
    description: string;
    title: string;
    banner: 'icon' | 'image' | 'small';
    selectable?: boolean;
};

const BannerDescriptionDemo = ({ description, title, banner, selectable = true }: BannerDescriptionDemoProps) => {
    const [selected, setSelected] = useState(false);
    const selectionProps = selectable ? { selected, onSelect: () => setSelected((s) => !s) } : {};

    return (
        <Card.Root href="#" {...selectionProps}>
            <Card.Banner size={banner === 'small' ? 'small' : 'large'}>
                {banner === 'image' ? (
                    <Card.BannerImage src="https://picsum.photos/seed/card-description/400/200" alt="" fit="cover" />
                ) : (
                    <Card.BannerIcon>
                        <IconFolder />
                    </Card.BannerIcon>
                )}
                <Card.BannerDescription>{description}</Card.BannerDescription>
            </Card.Banner>

            <Card.Title>{title}</Card.Title>
            <Card.Description>No status · 36 assets</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="Settings">
                    <IconCog size={16} />
                </Card.ActionButton>
            </Card.Action>
            <Card.Action>
                <Dropdown.Root>
                    <Dropdown.Trigger>
                        <Card.ActionButton aria-label="More actions">
                            <IconDotsVertical size={16} />
                        </Card.ActionButton>
                    </Dropdown.Trigger>
                    <Dropdown.Content>
                        <Dropdown.Item onSelect={() => {}}>Edit</Dropdown.Item>
                        <Dropdown.Item onSelect={() => {}}>Delete</Dropdown.Item>
                    </Dropdown.Content>
                </Dropdown.Root>
            </Card.Action>
        </Card.Root>
    );
};

type ActionsVisibilityDemoProps = { actionsVisibility: CardActionsVisibility; title: string };

const ActionsVisibilityDemo = ({ actionsVisibility, title }: ActionsVisibilityDemoProps) => {
    const [selected, setSelected] = useState(false);

    return (
        <Card.Root
            href="#"
            selected={selected}
            onSelect={() => setSelected((s) => !s)}
            actionsVisibility={actionsVisibility}
        >
            <Card.Banner>
                <Card.BannerImage src="https://picsum.photos/seed/card-actions/400/300" alt="" />
            </Card.Banner>

            <Card.Title>{title}</Card.Title>
            <Card.Description>{`actionsVisibility="${actionsVisibility}"`}</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="Settings">
                    <IconCog size={16} />
                </Card.ActionButton>
            </Card.Action>
            <Card.Action>
                <Dropdown.Root>
                    <Dropdown.Trigger>
                        <Card.ActionButton aria-label="More actions">
                            <IconDotsVertical size={16} />
                        </Card.ActionButton>
                    </Dropdown.Trigger>
                    <Dropdown.Content>
                        <Dropdown.Item onSelect={() => {}}>Edit</Dropdown.Item>
                        <Dropdown.Item onSelect={() => {}}>Delete</Dropdown.Item>
                    </Dropdown.Content>
                </Dropdown.Root>
            </Card.Action>
        </Card.Root>
    );
};

const ACTIONS_LONG_TITLE = 'Summer campaign hero image final approved version.jpg';

export const Default: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner size="large">
                    <Card.BannerImage src="https://picsum.photos/seed/card1/400/200" alt="Sample image" fit="cover" />
                </Card.Banner>

                <Card.ThumbnailIcon>
                    <IconFolder />
                </Card.ThumbnailIcon>

                <Card.Title>[Folder name that is long enough to be truncated]</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>

                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <IconCog size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <Card.ActionButton aria-label="More actions">
                                <IconDotsVertical size={16} />
                            </Card.ActionButton>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Edit</Dropdown.Item>
                            <Dropdown.Item onSelect={() => {}}>Delete</Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Card.Action>
            </Card.Root>
        );
    },
};

export const WithBadges: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner>
                    <Card.BannerImage
                        src="https://picsum.photos/seed/asset/300/300"
                        alt="Asset preview"
                        fit="contain"
                    />
                </Card.Banner>

                <Card.Title>Single Banner Image</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>
                <Card.Badges>
                    <Badge variant="highlight" emphasis="weak">
                        <IconSpeechBubbleEmpty size={20} /> 4
                    </Badge>
                    <Tooltip.Root>
                        <Tooltip.Trigger>
                            <Badge emphasis="weak">
                                <IconTarget size={20} />
                            </Badge>
                        </Tooltip.Trigger>
                        <Tooltip.Content side="top">Target</Tooltip.Content>
                    </Tooltip.Root>
                    <Tooltip.Root>
                        <Tooltip.Trigger>
                            <Badge variant="warning" emphasis="weak">
                                <IconExclamationMarkTriangle size={20} />
                            </Badge>
                        </Tooltip.Trigger>
                        <Tooltip.Content side="top">Warning</Tooltip.Content>
                    </Tooltip.Root>
                    <Badge variant="highlight">New</Badge>
                </Card.Badges>

                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <IconCog size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Card.ActionButton aria-label="More actions">
                        <IconDotsVertical size={16} />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        );
    },
};

export const BannerImageWithPadding: StoryObj<BannerImagePaddingControls> = {
    decorators: [
        (Story) => (
            <div style={{ width: 280 }}>
                <Story />
            </div>
        ),
    ],
    args: {
        padding: 'medium',
        fit: 'contain',
    },
    argTypes: {
        padding: {
            control: 'select',
            options: ['none', 'small', 'medium', 'large'],
            description: 'Inner padding between the image and the banner edges (small 16px, medium 24px, large 32px).',
        },
        fit: {
            control: 'inline-radio',
            options: ['cover', 'contain'],
            description: 'How the image fits the banner. Padding pairs best with `contain`.',
        },
    },
    render: (args) => <BannerImagePaddingDemo {...args} />,
};

export const SmallBannerWithImages: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner size="small">
                    <Card.BannerImage src="https://picsum.photos/seed/col1/300/200" alt="Image 1" />
                    <Card.BannerImage src="https://picsum.photos/seed/col2/300/200" alt="Image 2" />
                    <Card.BannerImage src="https://picsum.photos/seed/col3/300/200" alt="Image 3" />
                </Card.Banner>

                <Card.Title>[Collection name]</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>

                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <IconCog size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Card.ActionButton aria-label="More actions">
                        <IconDotsVertical size={16} />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        );
    },
};

export const SmallBannerWithIcon: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner size="small">
                    <Card.BannerIcon>
                        <IconImageStack />
                    </Card.BannerIcon>
                </Card.Banner>

                <Card.Title>[Collection name]</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>

                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <IconCog size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Card.ActionButton aria-label="More actions">
                        <IconDotsVertical size={16} />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        );
    },
};

export const DropTarget: Story = {
    decorators: singleCardDecorators,
    render: () => <DropTargetDemo />,
};

export const BannerImageBackgroundColor: Story = {
    decorators: singleCardDecorators,
    render: () => <BannerImageBackgroundColorDemo />,
};

export const BannerOverlayIcon: Story = {
    name: 'BannerIcon (overlay on an image)',
    decorators: singleCardDecorators,
    render: () => <BannerOverlayIconDemo />,
};

export const BannerDescription: StoryObj<BannerDescriptionDemoProps> = {
    name: 'BannerDescription (hover to reveal)',
    decorators: [
        (Story) => (
            <div style={{ width: 280 }}>
                <Story />
            </div>
        ),
    ],
    parameters: {
        docs: {
            description: {
                story:
                    'Nest `Card.BannerDescription` inside `Card.Banner` to fade the description in over the banner ' +
                    'while the card is hovered, keyboard-focused or has an open dropdown. The text is clamped with an ' +
                    'ellipsis to the lines that fit the banner, and on interactive cards it becomes the accessible ' +
                    "description of the card's link. Render it only when the entity has a description.",
            },
        },
    },
    argTypes: {
        banner: { control: 'inline-radio', options: ['icon', 'image', 'small'] },
        selectable: { control: 'boolean' },
    },
    args: {
        description: LONG_DESCRIPTION,
        title: 'Folder',
        banner: 'icon',
        selectable: true,
    },
    render: (args) => <BannerDescriptionDemo {...args} />,
};

export const BannerDescriptionVariants: Story = {
    name: 'BannerDescription variants (hover to compare)',
    parameters: {
        docs: {
            description: {
                story:
                    'Long text is clamped, short text is centred below the selection checkbox, image banners are ' +
                    'covered, and small banners offset the text past the checkbox. Cards without selection centre ' +
                    'the text in the whole banner. The last card has no description.',
            },
        },
    },
    render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            <BannerDescriptionDemo banner="icon" title="Long description" description={LONG_DESCRIPTION} />
            <BannerDescriptionDemo banner="icon" title="Short description" description={SHORT_DESCRIPTION} />
            <BannerDescriptionDemo banner="image" title="Over an image" description={SHORT_DESCRIPTION} />
            <BannerDescriptionDemo banner="small" title="Small banner" description={LONG_DESCRIPTION} />
            <BannerDescriptionDemo
                banner="icon"
                title="Long, without selection"
                description={LONG_DESCRIPTION}
                selectable={false}
            />
            <BannerDescriptionDemo
                banner="icon"
                title="Short, without selection"
                description={SHORT_DESCRIPTION}
                selectable={false}
            />
            <BannerDescriptionDemo banner="icon" title="Without description" description="" />
        </div>
    ),
};

export const ActionsOnHover: StoryObj<ActionsVisibilityDemoProps> = {
    name: 'Actions on hover',
    decorators: [
        (Story) => (
            <div style={{ width: 280 }}>
                <Story />
            </div>
        ),
    ],
    parameters: {
        docs: {
            description: {
                story:
                    'Set `actionsVisibility="hover"` on `Card.Root` to hide the `Card.Action` children until the card ' +
                    'is hovered, has keyboard focus or has an open menu. Hidden actions take no space, so the title ' +
                    'uses the full width. They stay in the tab order and are always visible on devices without hover.',
            },
        },
    },
    argTypes: {
        actionsVisibility: { control: 'inline-radio', options: ['always', 'hover'] },
    },
    args: {
        actionsVisibility: 'hover',
        title: ACTIONS_LONG_TITLE,
    },
    render: (args) => <ActionsVisibilityDemo {...args} />,
};

export const ActionsVisibilityComparison: Story = {
    name: 'Actions visibility (hover to compare)',
    render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 280px)', gap: 16 }}>
            <ActionsVisibilityDemo actionsVisibility="always" title={ACTIONS_LONG_TITLE} />
            <ActionsVisibilityDemo actionsVisibility="hover" title={ACTIONS_LONG_TITLE} />
        </div>
    ),
};

export const BannerIconWithThumbnail: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner>
                    <Card.BannerIcon>
                        <IconHome />
                    </Card.BannerIcon>
                </Card.Banner>
                <Card.Badges>
                    <Badge emphasis="strong">Installed</Badge>
                </Card.Badges>

                <Card.ThumbnailIcon>
                    <IconFolder />
                </Card.ThumbnailIcon>

                <Card.Title>[Folder name]</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>

                <Card.Action>
                    <Card.ActionButton aria-label="More actions">
                        <IconDotsVertical size={16} />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        );
    },
};

const FOLDER_COLORS = [
    { name: 'No color', color: undefined },
    { name: 'Red folder', color: '#FD7D7F' },
    { name: 'Orange folder', color: '#FDBD43' },
    { name: 'Yellow folder', color: '#F4E447' },
    { name: 'Green folder', color: '#B5DF3A' },
    { name: 'Blue folder', color: '#83C9FD' },
    { name: 'Purple folder', color: '#E3A7FD' },
];

export const FolderColors: Story = {
    parameters: {
        docs: {
            description: {
                story:
                    'For a user-defined color, such as a folder color, pass `color` to the icon inside ' +
                    '`Card.BannerIcon` and `Card.ThumbnailIcon`. Without it, the icons use the default color. The ' +
                    'cards show the folder colors users can pick in the library.',
            },
        },
    },
    render: () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {FOLDER_COLORS.map(({ name, color }) => (
                <Card.Root key={name} href="#" aria-label={name}>
                    <Card.Banner>
                        <Card.BannerIcon>
                            <IconFolderFilled color={color} />
                        </Card.BannerIcon>
                    </Card.Banner>
                    <Card.ThumbnailIcon>
                        <IconFolderFilled color={color} />
                    </Card.ThumbnailIcon>
                    <Card.Title>{name}</Card.Title>
                    <Card.Description>1,837 assets · No status</Card.Description>
                    <Card.Action>
                        <Card.ActionButton aria-label="More actions">
                            <IconDotsVertical size={16} />
                        </Card.ActionButton>
                    </Card.Action>
                </Card.Root>
            ))}
        </div>
    ),
};

export const WithThumbnailImage: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner>
                    <Card.BannerImage src="https://picsum.photos/seed/card4/400/200" alt="Banner" />
                </Card.Banner>

                <Card.ThumbnailImage src="https://picsum.photos/seed/logo/80/80" alt="Company logo" />

                <Card.Title>Card with Logo</Card.Title>

                <Card.Action>
                    <Card.ActionButton aria-label="Favorite">
                        <IconStar size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Card.ActionButton aria-label="More actions">
                        <IconDotsVertical size={16} />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        );
    },
};

export const MultipleBannerImages: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner size="large">
                    <Card.BannerImage src="https://picsum.photos/seed/img1/200/200" alt="Image 1" />
                    <Card.BannerImage src="https://picsum.photos/seed/img2/200/200" alt="Image 2" />
                    <Card.BannerImage src="https://picsum.photos/seed/img3/200/200" alt="Image 3" />
                </Card.Banner>

                <Card.Title>Three Images</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>

                <Card.Action>
                    <Card.ActionButton aria-label="Favorite">
                        <IconStar size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Card.ActionButton aria-label="More actions">
                        <IconDotsVertical size={16} />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        );
    },
};

export const WithoutBanner: Story = {
    decorators: singleCardDecorators,
    render: () => (
        <Card.Root href="#">
            <Card.ThumbnailIcon>
                <IconLightning />
            </Card.ThumbnailIcon>
            <Card.Badges>
                <Badge emphasis="strong">Installed</Badge>
            </Card.Badges>

            <Card.Title>[App name]</Card.Title>
            <Card.Description>No status · 36 assets</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="More actions">
                    <IconDotsVertical size={16} />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>
    ),
};

const gridCards = [
    {
        name: 'Healthway Labs',
        logo: 'https://picsum.photos/seed/hw/80/80',
        banner: 'https://picsum.photos/seed/hw-bg/400/200',
    },
    {
        name: 'Strive',
        logo: 'https://picsum.photos/seed/strive/80/80',
        banner: 'https://picsum.photos/seed/strive-bg/400/200',
    },
    {
        name: 'Pizza Pie',
        logo: 'https://picsum.photos/seed/pizza/80/80',
        banner: 'https://picsum.photos/seed/pizza-bg/400/200',
    },
    { name: 'Ventura: Corporate', logo: 'https://picsum.photos/seed/vent1/80/80' },
    { name: 'Ventura: Corporate', logo: 'https://picsum.photos/seed/vent2/80/80' },
    { name: 'Ventura: Corporate', logo: 'https://picsum.photos/seed/vent3/80/80' },
    { name: 'Micro: Commercial (al...', logo: 'https://picsum.photos/seed/micro/80/80' },
    {
        name: 'Nobrand: Neutral',
        logo: 'https://picsum.photos/seed/nobrand1/80/80',
        banner: 'https://picsum.photos/seed/nobrand1-bg/400/200',
    },
    {
        name: 'Nobrand: Neutral',
        logo: 'https://picsum.photos/seed/nobrand2/80/80',
        banner: 'https://picsum.photos/seed/nobrand2-bg/400/200',
    },
    { name: 'Ventura: Corporate', logo: 'https://picsum.photos/seed/vent4/80/80' },
];

export const ResponsiveGrid: Story = {
    render: () => {
        const [selectedKey, setSelectedKey] = useState<string | null>(null);

        return (
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                    gap: '1rem',
                }}
            >
                {gridCards.map((card) => {
                    const key = card.name + card.logo;
                    return (
                        <Card.Root
                            key={key}
                            href="#"
                            selected={selectedKey === key}
                            onSelect={() => setSelectedKey(selectedKey === key ? null : key)}
                        >
                            <Card.Banner>
                                {card.banner ? (
                                    <Card.BannerImage src={card.banner} alt={card.name} />
                                ) : (
                                    <Card.BannerIcon>
                                        <IconIcon />
                                    </Card.BannerIcon>
                                )}
                            </Card.Banner>

                            <Card.ThumbnailImage src={card.logo} alt={card.name} />

                            <Card.Title>{card.name}</Card.Title>
                            <Card.Description>No status · 36 assets</Card.Description>

                            <Card.Action>
                                <Card.ActionButton aria-label="Favorite">
                                    <IconStar size={16} />
                                </Card.ActionButton>
                            </Card.Action>
                            <Card.Action>
                                <Card.ActionButton aria-label="Settings">
                                    <IconCog size={16} />
                                </Card.ActionButton>
                            </Card.Action>
                            <Card.Action>
                                <Card.ActionButton aria-label="More actions">
                                    <IconDotsVertical size={16} />
                                </Card.ActionButton>
                            </Card.Action>
                        </Card.Root>
                    );
                })}
            </div>
        );
    },
};

export const LinkOnly: Story = {
    decorators: singleCardDecorators,
    render: () => (
        <Card.Root href="https://example.com" aria-label="Navigate to project">
            <Card.Banner>
                <Card.BannerImage src="https://picsum.photos/seed/link/400/200" alt="Link card" />
            </Card.Banner>

            <Card.ThumbnailIcon>
                <IconFolder />
            </Card.ThumbnailIcon>

            <Card.Title>[Project name]</Card.Title>
            <Card.Description>Click to navigate</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="More actions">
                    <IconDotsVertical size={16} />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>
    ),
};

const SelectableWithoutLinkDemo = () => {
    const [selected, setSelected] = useState(false);

    return (
        <Card.Root selected={selected} onSelect={() => setSelected((s) => !s)}>
            <Card.Banner>
                <Card.BannerIcon>
                    <IconFolder />
                </Card.BannerIcon>
            </Card.Banner>

            <Card.Title>[Deleted folder]</Card.Title>
            <Card.Description>Can be selected, not opened</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="More actions">
                    <IconDotsVertical size={16} />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>
    );
};

export const SelectableWithoutLink: Story = {
    decorators: singleCardDecorators,
    parameters: {
        docs: {
            description: {
                story:
                    'With `onSelect` and neither `href` nor `onClick`, a card can be selected but not opened. The ' +
                    'checkbox shows on hover, and the card has no surface, selected or not.',
            },
        },
    },
    render: () => <SelectableWithoutLinkDemo />,
};

const ToggleFromSurfaceDemo = () => {
    const [selected, setSelected] = useState(false);
    const toggle = () => setSelected((s) => !s);

    return (
        <Card.Root selected={selected} onSelect={toggle} onClick={toggle}>
            <Card.Banner>
                <Card.BannerIcon>
                    <IconFolder />
                </Card.BannerIcon>
            </Card.Banner>

            <Card.Title>Pick me</Card.Title>
            <Card.Description>The whole card toggles</Card.Description>
        </Card.Root>
    );
};

export const ToggleFromSurface: Story = {
    decorators: singleCardDecorators,
    parameters: {
        docs: {
            description: {
                story:
                    'With `onClick`, the surface is a button, not a link. Pass the same handler to `onClick` and ' +
                    '`onSelect` for a card whose whole surface toggles the selection, as in a picker.',
            },
        },
    },
    render: () => <ToggleFromSurfaceDemo />,
};

export const NonInteractive: Story = {
    decorators: singleCardDecorators,
    render: () => (
        <Card.Root>
            <Card.Banner>
                <Card.BannerImage src="https://picsum.photos/seed/static/400/200" alt="Static card" />
            </Card.Banner>

            <Card.ThumbnailIcon>
                <IconFolder />
            </Card.ThumbnailIcon>

            <Card.Title>[Display-only card]</Card.Title>
            <Card.Description>No status · 36 assets</Card.Description>

            <Card.Action>
                <Card.ActionButton aria-label="More actions">
                    <IconDotsVertical size={16} />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>
    ),
};

export const FullExample: Story = {
    decorators: singleCardDecorators,
    render: () => {
        const [selected, setSelected] = useState(false);

        return (
            <Card.Root href="#" selected={selected} onSelect={() => setSelected((s) => !s)}>
                <Card.Banner>
                    <Card.BannerImage src="https://picsum.photos/seed/full/400/300" alt="Full example" />
                </Card.Banner>
                <Card.Badges>
                    <Badge>New</Badge>
                </Card.Badges>

                <Card.ThumbnailImage src="https://picsum.photos/seed/fulllogo/80/80" alt="Logo" />

                <Card.Title>Complete Card Example</Card.Title>
                <Card.Description>No status · 36 assets</Card.Description>

                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <IconCog size={16} />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <Card.ActionButton aria-label="More actions">
                                <IconDotsVertical size={16} />
                            </Card.ActionButton>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Edit</Dropdown.Item>
                            <Dropdown.Item onSelect={() => {}}>Duplicate</Dropdown.Item>
                            <hr />
                            <Dropdown.Item onSelect={() => {}}>
                                <span className="tw-text-error">Delete</span>
                            </Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Card.Action>
            </Card.Root>
        );
    },
};
