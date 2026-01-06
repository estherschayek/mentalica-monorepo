# Flow Matching Service Improvements

## Overview
The `getFlowByTopicAgeGender` function has been significantly improved to provide intelligent flow matching based on topic, subtopic, age (calculated from birthYear), and gender.

## Key Improvements

### 1. **Age Calculation from Birth Year**
- ✅ Automatically calculates age from `birthYear`
- ✅ Matches calculated age to appropriate age range from database
- ✅ Supports various age range formats:
  - Standard ranges: "18-25", "26-35"
  - Special ranges: "Under 18", "Over 65"

### 2. **Intelligent Topic Matching**
- ✅ **Topic**: Uses regex for case-insensitive "includes" matching
- ✅ **SubTopic**: Uses regex for case-insensitive "includes" matching
- ✅ More flexible than exact matching

### 3. **Audience Matching**
- ✅ **Gender**: Matches gender in audience string (case-insensitive)
- ✅ **Age Range**: Matches calculated age range in audience string
- ✅ Uses `$and` operator to ensure both conditions are met when both are provided

### 4. **Performance Optimizations**
- ✅ Age ranges are cached (5-minute TTL) to avoid repeated DB queries
- ✅ Results are limited to 50 flows
- ✅ Results are sorted by `updatedAt` (most recent first)

### 5. **Best Match Algorithm**
- ✅ Optional `bestMatch` parameter returns the single best matching flow
- ✅ Scoring system prioritizes:
  - Exact topic match (10 points)
  - Exact subTopic match (10 points)
  - Partial topic/subTopic match (5 points each)
  - Gender in audience (5 points)
  - Age range in audience (5 points)

## API Usage

### Endpoint
```
POST /api/flow/match
```

### Request Body
```json
{
  "topic": "פסיכולוגיה",           // Required: Main topic
  "subTopic": "חרדה",              // Optional: Sub topic
  "birthYear": 1995,               // Optional: Birth year (will calculate age)
  "gender": "נקבה",                // Optional: Gender
  "bestMatch": false               // Optional: Return only best match (default: false)
}
```

### Response
```json
{
  "success": true,
  "data": [
    {
      "id": "flow-123",
      "name": "Flow Name",
      "topic": "פסיכולוגיה",
      "subTopic": "חרדה",
      "audience": "נקבה 18-25",
      "actions": [...]
    }
  ],
  "count": 1
}
```

## Example Scenarios

### Scenario 1: Exact Match
- User: topic="פסיכולוגיה", subTopic="חרדה", birthYear=2000, gender="נקבה"
- Flow: topic="פסיכולוגיה", subTopic="חרדה", audience="נקבה 18-25"
- Result: ✅ Match (age 24 falls in 18-25 range)

### Scenario 2: Partial Match
- User: topic="פסיכ", subTopic="חרד"
- Flow: topic="פסיכולוגיה", subTopic="חרדה"
- Result: ✅ Match (includes matching)

### Scenario 3: Age Range Matching
- User: birthYear=1990 (age 34)
- Age ranges in DB: ["18-25", "26-35", "36-45"]
- Flow: audience="נקבה 26-35"
- Result: ✅ Match (age 34 falls in 26-35 range)

## Files Created/Modified

1. **`server/chatbot2/services/flowMatchingService.js`** ✅ NEW
   - Complete flow matching service
   - Age calculation and range matching
   - Caching for performance

2. **`server/chatbot2/controllers/flowController.js`** ✅ UPDATED
   - Improved controller with better error handling
   - Support for `bestMatch` parameter
   - Better logging

3. **`server/chatbot2/routes/flowRoutes.js`** ✅ NEW
   - Route definition for flow matching

4. **`server/chatbot2/index.js`** ✅ UPDATED
   - Added flow routes

## Benefits

✅ **Accurate Matching**: Calculates age and matches to proper age range  
✅ **Flexible Search**: Uses "includes" matching for topics  
✅ **Performance**: Caching reduces database queries  
✅ **Scalable**: Can handle multiple matches or return best match  
✅ **Robust**: Handles edge cases (missing data, invalid inputs)  

## Testing

Test the endpoint:
```bash
curl -X POST http://localhost:3004/api/flow/match \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "פסיכולוגיה",
    "subTopic": "חרדה",
    "birthYear": 2000,
    "gender": "נקבה",
    "bestMatch": true
  }'
```

