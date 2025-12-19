// Check if this is a film page with Plot and Cast sections
function isFilmPage() {
  const plotHeading = Array.from(document.querySelectorAll('h2, h3')).find(
    h => h.textContent.trim() === 'Plot'
  );
  const castHeading = Array.from(document.querySelectorAll('h2, h3')).find(
    h => h.textContent.trim() === 'Cast'
  );
  
  return plotHeading && castHeading;
}

// Extract character-to-actor mappings from the Cast section
function extractCastMappings() {
  const castHeading = Array.from(document.querySelectorAll('h2, h3')).find(
    h => h.textContent.trim() === 'Cast'
  );
  
  if (!castHeading) return {};
  
  const mappings = {};
  let currentElement = castHeading.parentElement.nextElementSibling;
  
  // Navigate through elements until we hit the next section
  while (currentElement && !currentElement.querySelector('h2, h3')) {
    // Look for list items in the cast section
    const listItems = currentElement.querySelectorAll('li');
    
    listItems.forEach(li => {
      const text = li.textContent;
      
      // Common patterns:
      // "Actor Name as Character Name"
      // "Actor Name – Character Name"
      // "Actor Name - Character Name"
      const asMatch = text.match(/^([^–\-]+?)\s+as\s+(.+?)(?:\[|$|:|,)/i);
      const dashMatch = text.match(/^([^–\-]+?)\s+[–\-]\s+(.+?)(?:\[|$|:|,)/);
      
      if (asMatch) {
        const actorName = asMatch[1].trim();
        const characterName = asMatch[2].trim();
        mappings[characterName] = actorName;
      } else if (dashMatch) {
        const actorName = dashMatch[1].trim();
        const characterName = dashMatch[2].trim();
        mappings[characterName] = actorName;
      }
    });
    
    currentElement = currentElement.nextElementSibling;
  }
  
  return mappings;
}

// Replace character names with actor names in the Plot section
function replacePlotNames(mappings) {
  const plotHeading = Array.from(document.querySelectorAll('h2, h3')).find(
    h => h.textContent.trim() === 'Plot'
  );
  
  if (!plotHeading) return;
  
  let currentElement = plotHeading.parentElement.nextElementSibling;
  
  // Navigate through Plot section elements
  while (currentElement && !currentElement.querySelector('h2, h3')) {
    const paragraphs = currentElement.querySelectorAll('p');

    console.log(currentElement);
    console.log(currentElement.innerHTML);
    
      let html = currentElement.innerHTML;
      
      // Sort character names by length (longest first) to avoid partial replacements
      const sortedCharacters = Object.keys(mappings).sort((a, b) => b.length - a.length);
      
      sortedCharacters.forEach(character => {
        const actor = mappings[character];
        
        // Create a regex that matches the character name as a whole word
        // This avoids replacing parts of other words
        const regex = new RegExp(`\\b${character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
        
        // Replace with actor name, adding a subtle indicator
        html = html.replace(regex, `<span style="font-weight: 500;" title="Character: ${character}">${actor}</span>`);

        console.log('AFTER:',html);
      });
      
      currentElement.innerHTML = html;
    
    currentElement = currentElement.nextElementSibling;
  }
}

// Main execution
if (isFilmPage()) {
  const castMappings = extractCastMappings();
  
  if (Object.keys(castMappings).length > 0) {
    replacePlotNames(castMappings);
    console.log('Film Plot Actor Names: Replaced character names with actor names');
    console.log('Mappings found:', castMappings);
  }
}