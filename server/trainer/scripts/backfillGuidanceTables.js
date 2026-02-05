const { connectToDB, mongoose } = require('../../commonServer/db');
const GuidanceTable = require('../../commonServer/models/guidanceTable');
const ConversationFlow = require('../../commonServer/models/flowModel');

const findFlowByRouteId = async (flowRouteId) => {
  if (!flowRouteId) return null;
  if (mongoose.Types.ObjectId.isValid(flowRouteId)) {
    const flow = await ConversationFlow.findById(flowRouteId);
    if (flow) return flow;
  }
  return ConversationFlow.findOne({ id: flowRouteId });
};

const run = async () => {
  await connectToDB();

  const tables = await GuidanceTable.find({ isActive: true });
  let updated = 0;
  let missing = 0;
  let alreadyLinked = 0;

  for (const table of tables) {
    const flow = await findFlowByRouteId(table.flowRouteId);
    if (!flow) {
      missing += 1;
      console.warn('⚠️ Missing flow for guidance table:', {
        tableId: table._id.toString(),
        flowRouteId: table.flowRouteId,
      });
      continue;
    }

    const hasLink = Array.isArray(flow.routingTable)
      && flow.routingTable.some((id) => id.toString() === table._id.toString());

    if (hasLink) {
      alreadyLinked += 1;
      continue;
    }

    await ConversationFlow.updateOne(
      { _id: flow._id },
      { $addToSet: { routingTable: table._id } }
    );
    updated += 1;
  }

  console.log('✅ Guidance table backfill complete:', {
    totalTables: tables.length,
    updated,
    alreadyLinked,
    missingFlows: missing,
  });

  await mongoose.connection.close();
};

run().catch((err) => {
  console.error('❌ Backfill failed:', err);
  process.exit(1);
});

