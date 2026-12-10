/** UI labels for the verified-fix contract, in English and Bangla. */
export function fixLabels(bangla = false) {
  return bangla
    ? {
        verified: 'যাচাইকৃত: সঠিক সিনট্যাক্স',
        unverified: 'অযাচাইকৃত পরামর্শ। সাবধানে যাচাই করুন।',
        applyFix: 'ফিক্স প্রয়োগ করুন',
        undoLastFix: 'সর্বশেষ ফিক্স পূর্বাবস্থায় ফেরান',
        validSyntaxNote: 'সঠিক সিনট্যাক্স মানেই এটি আপনার ইচ্ছামতো কাজ করবে তা নিশ্চিত নয়।',
      }
    : {
        verified: 'Verified: valid syntax',
        unverified: 'Unverified suggestion. Check carefully.',
        applyFix: 'Apply fix',
        undoLastFix: 'Undo last fix',
        validSyntaxNote: 'Valid syntax does not guarantee it does what you intend.',
      };
}
