// ===== Notes Pad Logic =====

const notesEditor = document.getElementById('notesEditor');
const notesPreview = document.getElementById('notesPreview');

// Load notes from localStorage
function loadNotes() {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
        notesEditor.value = savedNotes;
        updatePreview();
    }
}

// Save notes to localStorage
function saveNotes() {
    localStorage.setItem('notes', notesEditor.value);
}

// Update preview
function updatePreview() {
    const markdown = notesEditor.value;
    const html = markdownToHtml(markdown);
    notesPreview.innerHTML = html;
}

// Simple Markdown to HTML converter
function markdownToHtml(markdown) {
    if (!markdown) return '<p style="color: var(--text-secondary);">ابدأ الكتابة لرؤية المعاينة...</p>';
    
    let html = markdown;
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/__(.*?)__/gim, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    html = html.replace(/_(.*?)_/gim, '<em>$1</em>');
    
    // Code blocks
    html = html.replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>');
    
    // Inline code
    html = html.replace(/`([^`]+)`/gim, '<code>$1</code>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank">$1</a>');
    
    // Images
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/gim, '<img src="$2" alt="$1" />');
    
    // Blockquotes
    html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');
    
    // Horizontal rule
    html = html.replace(/^---$/gim, '<hr />');
    
    // Unordered lists
    html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
    html = html.replace(/^- (.*$)/gim, '<li>$1</li>');
    
    // Wrap consecutive list items in ul tags
    html = html.replace(/(<li>.*<\/li>\n?)+/gim, (match) => {
        return '<ul>' + match + '</ul>';
    });
    
    // Ordered lists
    html = html.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
    
    // Wrap consecutive numbered list items in ol tags
    html = html.replace(/(<li>.*<\/li>\n?)+/gim, (match) => {
        if (match.includes('<ul>')) return match;
        return '<ol>' + match + '</ol>';
    });
    
    // Line breaks
    html = html.replace(/\n\n/gim, '</p><p>');
    html = html.replace(/\n/gim, '<br />');
    
    // Wrap in paragraphs
    html = '<p>' + html + '</p>';
    
    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/gim, '');
    html = html.replace(/<p>(<[uo]l>)/gim, '$1');
    html = html.replace(/(<\/[uo]l>)<\/p>/gim, '$1');
    html = html.replace(/<p>(<h[1-6]>)/gim, '$1');
    html = html.replace(/(<\/h[1-6]>)<\/p>/gim, '$1');
    html = html.replace(/<p>(<pre>)/gim, '$1');
    html = html.replace(/(<\/pre>)<\/p>/gim, '$1');
    html = html.replace(/<p>(<blockquote>)/gim, '$1');
    html = html.replace(/(<\/blockquote>)<\/p>/gim, '$1');
    
    return html;
}

// Auto-save on input
notesEditor.addEventListener('input', () => {
    updatePreview();
    saveNotes();
});

// Initialize
if (document.getElementById('notes')) {
    loadNotes();
    updatePreview();
}

