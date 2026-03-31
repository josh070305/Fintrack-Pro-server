const autoCategory = (description) => {
  const lowerDesc = description.toLowerCase();

  if (lowerDesc.includes('food') || lowerDesc.includes('restaurant') || lowerDesc.includes('eat') || lowerDesc.includes('lunch') || lowerDesc.includes('dinner') || lowerDesc.includes('grocery')) {
    return 'Food & Dining';
  } else if (lowerDesc.includes('uber') || lowerDesc.includes('taxi') || lowerDesc.includes('gas') || lowerDesc.includes('fuel') || lowerDesc.includes('transport') || lowerDesc.includes('metro') || lowerDesc.includes('bus')) {
    return 'Transportation';
  } else if (lowerDesc.includes('amazon') || lowerDesc.includes('shopping') || lowerDesc.includes('store') || lowerDesc.includes('buy') || lowerDesc.includes('purchase')) {
    return 'Shopping';
  } else if (lowerDesc.includes('netflix') || lowerDesc.includes('movie') || lowerDesc.includes('game') || lowerDesc.includes('spotify') || lowerDesc.includes('entertainment')) {
    return 'Entertainment';
  } else if (lowerDesc.includes('electric') || lowerDesc.includes('water') || lowerDesc.includes('internet') || lowerDesc.includes('rent') || lowerDesc.includes('bill') || lowerDesc.includes('utility')) {
    return 'Bills & Utilities';
  } else if (lowerDesc.includes('hospital') || lowerDesc.includes('doctor') || lowerDesc.includes('medicine') || lowerDesc.includes('pharmacy') || lowerDesc.includes('health')) {
    return 'Healthcare';
  } else if (lowerDesc.includes('school') || lowerDesc.includes('course') || lowerDesc.includes('book') || lowerDesc.includes('education') || lowerDesc.includes('tuition')) {
    return 'Education';
  } else if (lowerDesc.includes('flight') || lowerDesc.includes('hotel') || lowerDesc.includes('travel') || lowerDesc.includes('trip') || lowerDesc.includes('vacation')) {
    return 'Travel';
  } else if (lowerDesc.includes('salary') || lowerDesc.includes('paycheck') || lowerDesc.includes('income') || lowerDesc.includes('wage')) {
    return 'Salary';
  } else if (lowerDesc.includes('freelance') || lowerDesc.includes('client') || lowerDesc.includes('project') || lowerDesc.includes('invoice')) {
    return 'Freelance';
  } else if (lowerDesc.includes('invest') || lowerDesc.includes('dividend') || lowerDesc.includes('stock') || lowerDesc.includes('crypto')) {
    return 'Investment';
  } else if (lowerDesc.includes('gift') || lowerDesc.includes('present')) {
    return 'Gift';
  } else {
    return 'Other';
  }
};

module.exports = { autoCategory };