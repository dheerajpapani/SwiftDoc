// The options for creating a slide
export interface SlideOptions {
    title: string;
    subtitle?: string;
    content: string[]; // typically bullet points
    layout?: 'default' | 'title-only' | 'two-column' | 'image-left';
    backgroundColor?: string;
    backgroundImageUrl?: string;
}

// The internal representation of a Presentation
export interface Presentation {
    title: string;
    slides: SlideOptions[];
}
