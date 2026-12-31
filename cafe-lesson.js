(() => {
  const pair = (cafe,model,evidence) => ({cafe,model,evidence})
  const short = text => text.length > 17 ? [...text].slice(0,16).join('')+'…' : text
  const quote = text => '“'+short(text)+'”'
  const percent = p => p > 0 && p < .001 ? '<0.1%' : p < 1 && p > .999 ? '>99.9%' : (100*p).toFixed(1)+'%'
  const number = n => n && Math.abs(n) < .001 ? n.toPrecision(3) : n.toFixed(3)

  function reading({step,loss,priorLoss},label) {
    const values = Number.isFinite(loss) ? [priorLoss,loss].filter(Number.isFinite).map(number) : []
    return [Number.isFinite(step) && 'Step '+step,values.length && label+' '+values.join(' → ')].filter(Boolean).join(' · ')
  }

  function documentPair({phase,scene,index,count,score,mode,binary,missingVector,cafeTitle},text) {
    const chunk = index != null ? 'Chunk #'+index : ''
    const method = {model:'Model vectors',tfidf:'TF-IDF',keyword:'Keyword coverage'}[mode]
    const detail = [chunk,method,Number.isFinite(score) && 'score '+number(score),text].filter(Boolean).join(' · ')
    if (missingVector) return pair('A tasting note is blank','A vector is missing or has zero length',chunk+' · No usable comparison')
    switch (phase) {
      case 'read':
      case 'text': return pair('Copy the menu into the recipe book','Extract text before splitting it',binary ? 'PDF or Word → local Python reader' : phase === 'read' ? 'Text file → browser' : 'File → text → passages')
      case 'chunk': return index != null
        ? pair('Count the pieces on one card','Inspect one passage and its overlap',chunk+' · '+count+' tokens · '+text)
        : pair('Keep a few words across each cut','Split text into overlapping passages','Overlap controls how many tokens repeat')
      case 'query': return pair('Name the ingredients you need','Draft a query to search the passages',text || 'Waiting for a search term')
      case 'index':
      case 'indexed': return pair('Give each recipe a flavor profile',mode === 'model' ? 'Average the known words’ vectors' : 'Weight the words by how rare they are',detail || 'One vector per passage')
      case 'compare':
      case 'inspect': return pair('Read the flavor notes on one card',scene === 'encode' ? 'Inspect the passage vector' : 'Compare the query and passage vectors',detail || 'Cosine similarity compares directions')
      case 'rank': return pair('Tick off matching ingredients','Rank chunks by weighted word overlap',Number.isFinite(count) ? count+' keyword matches' : 'Rare words count more')
      case 'ranked': return count
        ? pair('Put the closest recipe first','Sort positive scores from high to low',detail)
        : pair('No recipe scored above zero','Keep only positive similarity scores','Zero positive matches')
      case 'pick': return pair('Check a recipe against the order',cafeTitle === 'Pin the chosen card' ? 'Include the passage in one prompt' : 'Review the selected passage',detail)
      case 'attach': return pair('Clip the chosen card to the slip','Add its text to the chat draft',text || 'Prompt changes · weights stay fixed')
      case 'toggle': return pair('Choose whether to consult the book','Switch automatic retrieval '+(scene === 'clear' ? 'off' : 'on'),'Chat setting · weights stay fixed')
      case 'lessons': return pair('Cover the end of each card','Pair a prefix with its continuation',Number.isFinite(count) ? 'Practice pairs · '+count : 'Preparing examples leaves weights unchanged')
      case 'clear': return pair('Remove the cards from the shelf','Clear the searchable documents','Existing copies in examples or replies can remain')
    }
  }

  function guidePair({action,phase,scene,cafeTitle,words,kind},text) {
    if (action === 'explore' && phase === 'requests') return pair('Set aside new orders for a fair check','Turn each training form into five questions','Check forms stay out of training')
    if (action === 'sort') {
      switch (cafeTitle) {
        case 'File the practice orders': return pair('Practice with this pile','Train on its questions and answers','Training examples guide weight updates')
        case 'Save some for a quiz': return pair('Check progress on a separate pile','Measure validation loss','Validation leaves weights unchanged')
        case 'Seal the final orders': return pair('Keep some orders out of practice','Score answers on held-out questions','Test examples stay out of training')
        default: return pair('Make three piles of slips','Split examples by how they’ll be used','Training · validation · test')
      }
    }
    if (action === 'prompt') return pair('Hide the answer on the slip','Send the test question on its own',text || 'Answer key withheld')
    if (action === 'test' && words?.length === 2) return pair('Check this item against the slip','Compare the tokens at this position','Expected '+quote(words[0])+' · generated '+quote(words[1]))
    if (action === 'test') return pair('Try an unfamiliar order','Test with examples held out of training','A whole reply must match the answer key')
    if (action === 'check' && phase === 'test') return pair('Check the entire order','Score the full reply for an exact match',scene === 'match' ? 'All tokens match' : 'At least one token differs')
    if (phase === 'apply') return pair('Check the receipt against the count','Verify the answer against its source',scene === 'error' ? 'Example · the reply adds extra tickets' : scene === 'match' ? 'Example · both counts agree' : 'Example · check both the votes and the total')
    if (action === 'search') return scene === 'cut'
      ? pair('Make a card for each notice','Split the bulletin at blank lines',text)
      : pair('Check headings for the order’s words','Rank notices by shared words','Shared words · '+text)
    if (phase === 'host') {
      switch (scene) {
        case 'send': return pair('Pass the slip to the kitchen','Send a request to the local server','Browser → Python')
        case 'encode': return pair('Find a code for each item','Convert the prompt into token IDs','Text → tokens → IDs')
        case 'brew': return pair('Make the next item on the order','Score possible next tokens','Saved weights stay fixed')
        case 'write': return pair('Add the new item to the slip','Use the new token in the next guess','Repeat until the stop token or length limit')
        case 'serve': return pair('Return the completed receipt','Send the reply back to the browser','Python → JSON → browser')
      }
    }
    if (phase === 'play' && scene === 'send') return pair('Try one order with two recipes','Run one prompt at two checkpoints','Random weights · trained weights')
    if (phase === 'network' && scene === 'write') return pair('Mark each item’s place in line','Look up the vector for its position',text)
    if (phase === 'train' && kind === 'guide') {
      if (scene === 'brew') return pair('Try the recipe on a stack of cards','Predict the next tokens in a batch','Forward pass · weights stay fixed')
      if (scene === 'adjust') return pair('Turn the dials using the taste test','Use gradients to adjust the weights','Optimizer · one update per batch')
      if (cafeTitle === 'Trace what changed the taste') return pair('Find which dials affect the taste','Trace the loss back to each weight','A gradient estimates the effect of a small change')
      return pair('Check each item on the order','Average penalties over predicted tokens','Lower target probability → higher penalty')
    }
    if (action === 'request' && scene === 'send') return pair('Ask for the selected recipe','Request a saved model’s results','Local request · no weight updates')
  }

  function measurements(event) {
    const {phase,action,scene,kind,words=[],ids,top,token,score,probability,target,count,total,index,cafeTitle} = event
    const rows = []
    const add = (label,value,before,unit='') => {
      if (Number.isFinite(value)) rows.push({label,value,before,unit})
    }
    const tally = (label,value) => add(label,value,undefined,'count')
    if (event.missingVector || phase === 'error' || action === 'request') return rows
    if (action === 'explore' && phase === 'requests') {
      tally('Questions per form',5)
    } else if (action === 'sort') {
      const pile = {'File the practice orders':'Training cards','Save some for a quiz':'Validation cards','Seal the final orders':'Test cards'}
      if (cafeTitle !== 'Shuffle the order slips') tally(pile[cafeTitle] || 'Cards in this pile',count)
      tally('All cards',total)
    } else if (action === 'search') {
      tally('Matched terms',count)
      tally('Search terms',total)
    } else if (phase === 'attention' || action === 'attention') {
      add('Attention'+(words.length ? ' to '+quote(words[0]) : ''),score,undefined,'%')
    } else if (Number.isFinite(score)) {
      add(action === 'explore' ? 'Cosine similarity' : 'Match score',score,event.priorScore)
    } else if (phase === 'adjust') {
      add('One weight',event.weightAfter,event.weightBefore,'weight')
    } else if (phase === 'preview' && action === 'start') {
      tally('Complete pairs',count)
    } else if (phase === 'batch' || phase === 'send') {
      if (action === 'train' || action === 'start' || action === 'practice') tally('Examples',count)
      if (phase === 'send' && action === 'train') tally('Requested steps',total)
    } else if (Number.isFinite(event.component) && Number.isFinite(event.offset)) {
      add('Token value',event.component,undefined,'weight')
      add('Position value',event.offset,undefined,'weight')
      add('Sum',event.component+event.offset,undefined,'weight')
    } else if (phase === 'tokens' || phase === 'mask' || scene === 'encode') {
      if (phase === 'mask') tally('Visible tokens'+(Number.isFinite(total) ? ' (of '+total+')' : ''),index)
      if (action === 'start') tally('Token IDs',count)
      else words.forEach((word,i) => add(quote(word),ids?.[i],undefined,'id'))
    } else if (action === 'test' || (top?.length && (phase === 'token' || scene === 'serve' || scene === 'brew'))) {
      if (action === 'test') tally('Token position',index)
      for (const choice of top || []) add((choice.token === token ? 'Chosen · ' : '')+quote(choice.token),choice.p,undefined,'%')
    } else {
      add(action === 'correct' && kind !== 'replay' ? 'Answer loss' : 'Training loss',event.loss,event.priorLoss)
      add('Validation loss',event.validationLoss,event.priorValidationLoss)
      if (phase === 'measure') add('Token penalty',event.penalty)
      if (phase !== 'update' || kind !== 'guide') {
        add('Chance of '+(target ? quote(target) : 'target'),probability,event.priorProbability,'%')
      }
      if (action === 'start' && phase === 'reply') tally('Parameters',event.parameters)
    }
    return rows
  }

  window.compareCafeStep = (event = {}) => ({...comparison(event),rows:measurements(event)})

  function comparison(event) {
    const {action,phase,scene,kind,source,words = [],ids,top,token,step,score,count,index,total,
      guess,target,probability,parameters,weightBefore,weightAfter,penalty,component,offset} = event
    const text = words.map(short).join(' · ')
    const chat = action === 'chat', correction = action === 'correct'
    const sample = guess && target && 'First answer token · guess '+quote(guess)+' · target '+quote(target)+(Number.isFinite(probability) ? ' '+percent(probability) : '')
    const guide = guidePair(event,text)
    if (guide) return guide
    if (action === 'document') {
      const document = documentPair(event,text)
      if (document) return document
    }
    if (scene === 'error' || phase === 'error') return pair('Pause this order','Check the message for this step','No further result shown for this event')
    if (phase === 'attention' || action === 'attention') return pair('Give some clues more weight','Mix information from visible tokens',
      Number.isFinite(score) && words.length ? 'Largest attention share · '+quote(words[0])+' '+percent(score) : text || 'Attention uses the text so far')
    if (phase === 'visit') {
      switch (action) {
        case 'start': return pair('Try the first order before practice','Read the initial prediction','Step 0 · random weights')
        case 'train': return pair('Practice the whole stack at once','Use all examples in each update','One batch → one weight update')
        case 'chat': return pair('Serve an order with today’s recipe','Generate a reply one token at a time','Inference · weights stay fixed')
        case 'explore': return pair('Compare two flavor profiles','Compare the directions of vectors','Similar directions give higher scores')
        case 'document': return pair('Turn the menu into recipe cards','Make short passages searchable','Document → chunks → search')
      }
    }
    if (phase === 'tokens' || scene === 'encode') {
      if (Number.isFinite(component) && Number.isFinite(offset)) return pair('Combine the item and its place','Add the token and position values',component.toFixed(5)+' + ('+offset.toFixed(5)+') ≈ '+(component+offset).toFixed(5))
      if (action === 'start') return pair('Number the items on the menu','Build a vocabulary from all examples',Number.isFinite(count) ? count+' IDs including special markers' : 'One ID per distinct token')
      const codes = words.flatMap((word,i) => Number.isInteger(ids?.[i]) ? [short(word)+' → '+ids[i]] : []).join(' · ')
      return pair('Match each item to its menu code',source === 'journey' || phase === 'network' ? 'Use each ID to find a vector' : 'Look up a token ID for each piece',codes || text || 'Each ID selects one vocabulary entry')
    }
    if (phase === 'token' || (scene === 'serve' && token && phase !== 'reply')) {
      const first = top?.[0]
      const chosen = top?.find(item => item.token === token)
      const result = token ? 'Chosen '+quote(token)+(Number.isFinite(chosen?.p) ? ' '+percent(chosen.p) : '') : 'Next-token choice'
      const leader = first && first.token !== token && Number.isFinite(first.p) ? ' · leader '+quote(first.token)+' '+percent(first.p) : ''
      return token === '<eos>' ? pair('Mark the slip complete','Stop without adding another word',result+leader)
        : pair('Add one item to the slip','Append the chosen token to the reply',result+leader)
    }
    switch (phase) {
      case 'B': return pair('Take the order at the counter','Collect the prompt in the browser','Browser · input and display')
      case 'P': return pair('Route the ticket through the kitchen','Handle the request in Python','Local server · checks and runs requests')
      case 'T': return pair('Separate the items on a slip','Split text into tokens','Words and punctuation → IDs')
      case 'G': return pair('Run the machine with its settings','Calculate scores with model weights','MLX · local computation')
      case 'R': return pair('Keep the stack within reach','Hold the model and examples in memory','Working memory · current session')
      case 'preview': return chat ? pair('Draft an order','Preview the prompt tokens',text || 'No question sent yet')
        : pair('Write the order and what to serve','Pair a question with an answer',text || 'Draft · no training yet')
      case 'draft': return pair('Review a change to the order','Draft a clue or correction',text || 'Editing leaves weights unchanged')
      case 'clue':
      case 'context': return pair('Choose what goes on the slip','Prepare text for the next prompt',text || 'Editing leaves weights unchanged')
      case 'query': return pair('List the flavors to look for','Prepare a vector search',text || 'Waiting for a search term')
      case 'inference': return pair('Change the note on one slip','Compare replies with fixed weights','Question → with clue → question again')
      case 'compare':
      case 'pick': return pair('Compare two flavor profiles','Measure cosine similarity',
        [kind === 'guide' ? 'Illustrative vectors' : 'Model vectors',words.map(short).join(' ↔ '),Number.isFinite(score) && number(score)].filter(Boolean).join(' · '))
      case 'request': return pair('Send the practice order','Request a practice run in memory','Practice leaves the saved checkpoints intact')
      case 'send':
        if (chat) return pair('Ask for one order','Send the prompt for a reply',text || 'Inference · weights stay fixed')
        if (correction) return pair('Return one corrected order','Send a preferred answer for training','One question · one answer · one update requested')
        return action === 'train' ? pair('Reuse the stack in the kitchen','Request updates on the saved examples',Number.isFinite(count) && Number.isFinite(total) ? count+' examples per step · '+total+' requested' : 'Each step uses all the examples')
          : pair('Send the practice cards','Send the examples to local Python',Number.isFinite(count) ? 'Question and answer pairs · '+count : 'Question and answer pairs')
      case 'server': return pair('Check the ticket before starting','Check the request and its inputs',action === 'start' ? 'New run · validate the examples' : 'Local Python · use the current session')
      case 'weights': return pair('Set the dials at random','Initialize the model’s weights','Step 0 · no updates yet')
      case 'mask': return pair('Hide what comes next on the card','Limit each guess to earlier text','Visible ending · '+text)
      case 'batch': {
        const stack = action === 'practice' ? target ? text+' → target '+quote(target) : 'Practice sketch · 64 cards per batch'
          : Number.isFinite(count) && text ? 'Cards · '+count+' · first prompt starts with '+text : 'Each step uses all the examples'
        return pair('Lay out a stack of practice cards','Process the examples as one batch',stack)
      }
      case 'forward':
        if (chat) return pair('Reread the order so far','Score possible next tokens',[index && 'Choice '+index,text,'weights unchanged'].filter(Boolean).join(' · '))
        if (correction) return pair('Uncover the preferred order in turn','Predict each piece of the correction',target ? 'First target · '+quote(target) : 'Question and correct answer prefix')
        return pair('Guess each covered item','Predict the next token at each position',sample || (step && index && total ? 'Step '+step+' · pass '+index+' of '+total+' · weights unchanged' : 'Use the correct text so far'))
      case 'predict': return pair('Try the recipe on one card','Check the correct token’s probability',target && Number.isFinite(probability) ? 'Target '+quote(target)+' · '+percent(probability) : 'Practice sketch · compare possible next tokens')
      case 'measure': return pair('Grade one item on the slip','Measure one target token’s penalty',target && Number.isFinite(penalty) ? quote(target)+' · penalty '+number(penalty) : 'Practice sketch · less likely means a larger penalty')
      case 'loss':
      case 'history': return pair(kind === 'replay' ? 'Read the saved tasting note' : 'Compare the taste with the recipe',
        correction && kind !== 'replay' ? 'Score the preferred answer and stop' : 'Check the average token penalty',
        reading(event,correction && kind !== 'replay' ? 'Answer loss' : 'Training loss') || 'Lower loss means less surprise')
      case 'adjust': return pair('Follow the change on one dial','Inspect one weight after the update',
        Number.isFinite(weightBefore) && Number.isFinite(weightAfter) ? 'Weight '+weightBefore.toFixed(5)+' → '+weightAfter.toFixed(5) : 'Practice sketch · gradients guide each change')
      case 'update':
        if (kind === 'guide') return pair('Plan which dials to turn','Use gradients to guide an update','Exploring these phases leaves weights unchanged')
        return pair('Turn the dials once','Use the measured errors to change weights',reading(event,correction ? 'Answer loss' : 'Training loss') || 'One optimizer step')
      case 'reply':
        if (chat) return pair('Return the completed order','Display the generated reply',token === '<eos>' ? 'Stop token reached · weights unchanged' : token ? 'Reply limit reached · weights unchanged' : 'Inference · weights unchanged')
        if (action === 'start') return pair('Check the new machine’s settings','Record the starting loss',[parameters && parameters.toLocaleString()+' parameters',reading(event,'Training loss')].filter(Boolean).join(' · ') || 'Before the first update')
        if (correction) return pair('Keep the corrected settings','Save one update for this session',reading(event,'Answer loss') || 'Correction applied')
        return pair('Keep the new recipe settings','Check the first example again',sample || reading(event,'Training loss') || 'Training history returned')
      case 'reset': return pair('Set the old recipe aside','Drop this tab’s reference to the model','Editable examples remain')
      case 'play': return pair('Choose wording for an order','Prepare a prompt for comparison',text || 'Use the same text for both checkpoints')
      case 'loading': return pair('Prepare the example','Load the lesson','Waiting for the example')
    }
    const first = top?.[0]
    if (first) return pair('Try the recipe on the slip','Rank next-token candidates','Leading token '+quote(first.token)+' · '+percent(first.p))
    if (Number.isFinite(event.loss)) return pair('Compare saved tasting notes','Inspect a recorded training score',reading(event,'Training loss'))
    return pair('Write an order and what to serve','Make a question and answer pair','One pair = one practice example')
  }

  function sendQuestion(source) {
    switch (source) {
      case 'first': return 'How does the first order turn out? The barista’s first try shows what the untrained model can do.'
      case 'check': return 'With the same order on the counter again, you can compare the model’s replies before and after practice.'
      case 'history': return 'The barista clips earlier slips to this order. The model can use those messages as clues in this reply.'
      case 'document': return 'The barista clips a recipe to the order. The model reads that passage along with your question.'
      case 'before': return 'The barista takes the order on its own. This gives you a reply to compare with the next try.'
      case 'withClue': return 'A note on the order gives the model a clue for one reply. The weights stay the same.'
      case 'withoutClue': return 'The barista removes the note. The model sees the original question again with its weights unchanged.'
      case 'afterCorrection': return 'The barista retries the order with the new settings. The model uses its updated weights without a hint.'
      default: return 'The barista sends your order to the kitchen. The model will answer using its current settings.'
    }
  }

  function documentStep({phase, scene, mode, count, index, missingVector, cafeTitle}) {
    if (missingVector) return 'The barista is missing tasting notes. The search needs a usable vector for both the question and the passage.'
    switch (phase) {
      case 'read':
      case 'text': return 'The barista copies a menu into the recipe book. The app reads the text so it can split it into passages.'
      case 'chunk': return index != null
        ? 'The barista holds up one recipe card. The app shows the text pieces, or tokens, in this chunk.'
        : 'The barista cuts a long menu into recipe cards. Each short passage, called a chunk, can be searched on its own.'
      case 'query': return 'What should the barista look for? Your question helps the app find matching passages.'
      case 'index': return mode === 'model'
        ? 'The barista blends tasting notes. The app averages the known words’ lists of numbers into one vector per chunk.'
        : 'The barista lists each card’s flavors. Each chunk gets a list of numbers called a vector, with rarer words counting more.'
      case 'indexed': return 'The barista files the cards by their tasting notes. The app keeps each chunk’s vector ready for a search.'
      case 'compare': return 'How close are the flavors? The question and passage score higher when their vectors point in similar directions.'
      case 'rank': return count === 0
        ? 'The barista finds no card with the requested ingredients. Try a keyword that appears in the document.'
        : 'The barista checks off matching ingredients. The app ranks passages by shared words, giving rare matches more weight.'
      case 'ranked': return count === 0
        ? 'No card fits the order. None of the passages scored above zero for this question.'
        : 'The barista shows the closest cards first. A high score suggests a passage to read, so check its wording.'
      case 'inspect': return scene === 'search'
        ? 'The barista checks one card against your order. The score shows how closely their vectors line up.'
        : 'The barista studies one card’s tasting notes. You can inspect the numbers that represent this passage.'
      case 'pick': return cafeTitle === 'Pin the chosen card'
        ? 'The barista pins one recipe to the order. The app adds the chosen passage to your next question.'
        : 'Double-check the recipe with the barista. Read the selected passage to see whether it answers your question.'
      case 'attach': return 'The barista clips a card to your slip. Its text becomes a clue in your chat draft and leaves the weights alone.'
      case 'toggle': return scene === 'clear'
        ? 'The barista sets the recipe box aside. Chat will skip automatic document searches.'
        : 'The barista opens the recipe box. Chat can now search your passages for a clue.'
      case 'lessons': return count === 0
        ? 'The practice stack is empty. Select a passage to make examples for the model.'
        : 'The barista makes practice cards. Each example pairs the start of a passage with the text that follows.'
      case 'clear': return 'The recipe book goes back on the shelf. Clearing the search list leaves the model’s weights unchanged.'
      case 'error': return 'The barista pauses while copying a recipe. Check the file message to see why the app stopped reading.'
    }
  }

  function guideStep({action, phase, scene, cafeTitle}) {
    if (action === 'explore' && phase === 'requests') return 'The barista sets aside new orders for a fair check. The lab turns each training form into five questions about the order, missing details and the team that handled it.'
    switch (action) {
      case 'sort':
        switch (cafeTitle) {
          case 'File the practice orders': return 'The barista sets out practice orders. Only examples in the training pile guide changes to the model’s weights.'
          case 'Save some for a quiz': return 'The barista saves a few orders for a quiz. These examples measure progress without changing the weights.'
          case 'Seal the final orders': return 'The barista seals a set of fresh orders for a final test. These examples stay out of training.'
          default: return 'The barista shuffles the cards so the examples can be split into practice, progress checks and a final test.'
        }
      case 'search':
        if (scene === 'cut') return 'The barista separates the notices. Each block of text between blank lines becomes a passage to search.'
        return scene === 'match'
          ? 'The barista picks the best matching notice. The app puts that passage beside the question for the model to read.'
          : 'The barista scans the headings. The app counts words they share with the question to find the closest one.'
      case 'prompt': return 'The barista reads a fresh order. The model sees the test question while the answer key stays hidden.'
      case 'test':
        if (scene === 'match') return 'The barista checks an item off the slip. This part of the model’s reply matches the answer key.'
        if (scene === 'error') return 'The barista spots a different item. At this position the model’s reply differs from the expected answer.'
        return 'The barista sets aside a fresh order. A test checks how the model handles examples it hasn’t practiced.'
      case 'check': return scene === 'error'
        ? 'The barista sends the order back. Comparing the whole reply with the original shows a mismatch.'
        : 'The barista checks the whole order. The reply agrees with the expected answer.'
      case 'apply': return scene === 'write'
        ? 'The barista counts the tickets first. Use that tally to check the numbers in the model’s reply.'
        : 'The barista reads two receipts. Compare both totals with the original tickets to check the replies.'
    }
    if (phase === 'network' && scene === 'write') return 'Where does this item go on the slip? The model uses position numbers to keep track of word order.'
    if (cafeTitle === 'Pair the item with its place') return 'The barista pairs an item with its place. The model adds the numbers for the token and its position.'
    if (cafeTitle === 'Trace what changed the taste') return 'The barista traces a taste back to the dials. The model works backward to estimate how each weight affects loss.'
    if (phase === 'play' && scene === 'send') return 'The barista sends the same slip twice. Compare how the model answers before and after training.'
    if (phase === 'host' && scene === 'encode') return 'Like a barista entering menu codes, the app turns the words and punctuation on your slip into token IDs.'
    if (phase === 'host' && scene === 'write') return 'The barista adds one item to the slip. The model uses the longer sequence to predict what comes next.'
  }

  window.explainCafeStep = event => {
    const {action, phase, scene, kind, source, token, cafeTitle} = event || {}
    const chat = action === 'chat', correct = action === 'correct'
    const detail = action === 'document' ? documentStep(event) : guideStep(event || {})
    if (detail) return detail
    if (phase === 'error' || scene === 'error') return action === 'explore'
      ? 'The barista needs a familiar ingredient. Check the search words so the app can look up their vectors.'
      : 'The barista pauses the order. Check the message in the app to see why this step stopped.'
    if (phase === 'attention' || action === 'attention') return 'Which clues on the slip matter most? Attention lets some tokens influence the next prediction more than others.'
    if (phase === 'visit') {
      switch (action) {
        case 'start': return 'The barista tries the machine with random settings. The model makes its first guess before any training.'
        case 'train': return 'The barista lays out the practice cards. The model will use the examples together to learn what comes next.'
        case 'chat': return 'Your question is a new order. The model uses it to prepare a reply while its weights stay fixed.'
        case 'explore': return 'The barista compares flavors. Here you can compare the lists of numbers, called vectors, that represent words.'
        case 'document': return 'The barista cuts a menu into cards. The app splits a document into short passages you can search.'
        default: return 'The barista writes an order and what to serve. Each question and answer pair gives the model a practice example.'
      }
    }
    switch (phase) {
      case 'B': return 'The counter is your browser. Write an order here and see the reply the model sends back.'
      case 'P': return 'The kitchen takes tickets from the counter. A local Python program handles requests from your browser.'
      case 'T': return 'The barista splits an order into items. The app splits text into pieces called tokens and gives each one an ID.'
      case 'G': return 'The machine brews with its current settings. Your computer uses the model’s weights to calculate predictions.'
      case 'R': return 'The barista keeps the cards within reach. Your computer holds the examples and model weights in working memory.'
      case 'preview': return chat
        ? 'The barista writes your order. The browser previews the words and punctuation that will become tokens.'
        : 'The barista writes practice cards. Pair each question with the answer you want the model to learn.'
      case 'context': return 'The barista chooses which earlier slips to include. The model sees only the chat history sent with this question.'
      case 'draft': return cafeTitle === 'Add a reminder'
        ? 'The barista drafts a reminder. A clue can guide one reply while the model’s weights stay the same.'
        : 'You can still revise the barista’s order slip. The model’s weights stay unchanged until you teach the correction.'
      case 'clue':
      case 'inference': return 'The barista can add a note to the second order. Compare the replies while the model’s weights stay fixed.'
      case 'query': return 'The barista writes down flavors to compare. The app will look up the numbers that represent your search words.'
      case 'compare':
      case 'pick': return 'The barista compares two recipes. A higher score means their word vectors point in more similar directions.'
      case 'send':
        if (chat) return sendQuestion(source)
        if (correct) return 'The barista sends back one corrected order. Your question and preferred answer form a single training example.'
        return action === 'train'
          ? 'The barista sends a request to practice. The app will reuse the examples it already has in memory.'
          : 'The barista passes the stack to the kitchen. The browser sends your examples to the local app to build a model.'
      case 'server': return correct
        ? 'The barista checks the corrected slip. The app checks the current model and its vocabulary before training.'
        : 'The kitchen checks the ticket. The local app checks your request before the model gets to work.'
      case 'tokens':
        if (action === 'start') return 'The barista numbers the menu. Each distinct piece of text gets an ID in the model’s vocabulary.'
        if (action === 'tokens' || source === 'journey') break
        return 'Each menu item has a code. The app gives each piece of your question a number from its list of token IDs.'
      case 'weights': return 'The machine starts with random dial settings. These numbers, called weights, shape the model’s first predictions.'
      case 'mask': return 'The barista covers the rest of the slip. The model can only use the text so far to predict the next token.'
      case 'batch': return 'One stack of practice orders is a batch. The model works on these examples together.'
      case 'forward':
      case 'predict':
        if (chat) return 'The barista rereads the slip. The model uses your question and the reply so far to score possible next tokens.'
        if (correct) return 'The barista uncovers the corrected slip piece by piece. Each prediction uses the right answer up to that point.'
        return 'The barista tries the current recipe. The model predicts what comes next at each spot on the practice cards.'
      case 'measure': return 'Time for a taste test. The smaller the chance the model gave the correct token, the larger its penalty.'
      case 'loss':
        if (kind === 'replay') return 'The barista reads an earlier tasting note. This recorded loss measures prediction errors at that step.'
        if (correct) return 'The barista grades just the corrected order. Only the answer tokens and the stop marker count toward this loss.'
        return 'How close was the taste to the recipe? Loss rises when the model gives the right tokens lower chances.'
      case 'update':
      case 'adjust': return correct
        ? 'The barista adjusts the dials once. The model changes its weights using the errors on your preferred answer.'
        : 'Turning the machine’s dials is like changing the model’s weights. Training adjusts them to try to reduce errors.'
      case 'history': return 'The barista checks an earlier recipe. The recorded score shows how the model was doing at this point in training.'
      case 'reply':
        if (correct) return 'The barista keeps the new settings. The model can now try your question again with the adjusted weights.'
        if (action === 'start') return 'The machine is ready for a first order. The app has the new model’s vocabulary and starting score.'
        if (action === 'train') return 'The barista keeps the new settings. The app shows the training scores so you can check what changed.'
        if (token === '<eos>') return 'Order complete. The model chose the stop marker and the app returns the reply without it.'
        if (chat && token) return 'The barista has reached the end of the slip. The app returns the reply because it hit the length limit.'
        return 'The barista hands over the order. The app shows the reply and keeps the model’s weights unchanged.'
      case 'reset': return 'The barista clears the counter. The app lets go of this model so you can build a fresh one.'
    }
    switch (phase === 'token' ? 'serve' : scene) {
      case 'send': return 'The barista passes a ticket to the kitchen. The browser asks the local app to run the selected example.'
      case 'write': return 'The barista prepares a slip. The words you put on it become the input the model reads.'
      case 'encode': return 'The barista looks up a recipe by number. Each token ID picks a row of numbers the model can use.'
      case 'brew': return 'The barista uses the current recipe. The model calculates how likely each next token is.'
      case 'score': return kind === 'replay'
        ? 'The barista checks a saved tasting note. The recorded loss shows how well the model predicted the practice text.'
        : 'The barista compares the taste with the recipe. The model’s loss measures how far its predictions missed the mark.'
      case 'adjust': return 'The barista turns the dials. Training changes the model’s weights to try to lower the loss.'
      case 'serve':
        if (token === '<eos>') return 'The barista marks the order complete. The model chose a stop token, so it adds no more text.'
        return token
          ? 'The barista adds one item to the order. The chosen token joins the reply and can guide the next prediction.'
          : 'The barista hands over a receipt. The browser receives the reply and a record of the model’s predictions.'
      default: return 'The barista waits for an order. A question and its answer give the model an example to practice on.'
    }
  }
})()
