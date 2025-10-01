useEffect(() => {
  if (deployedSuccess && deployData) {
    const addToSupabase = async () => {
      const { data, error } = await supabase.from("switchboxes").insert([
        {
          contract_address: deployData.contractAddress, // Adjust based on your hook's return structure
          owner_address: useAccount().address?.toLowerCase(), // Current user's address
          inactivity_threshold: thresholdInSeconds,
          last_ping: Math.floor(Date.now() / 1000), // Initial ping time
        },
      ]);
      if (error) console.error("Supabase error:", error);
      else console.log("Added to Supabase:", data);
    };
    addToSupabase();
    refetchSwitches(); // Refresh userSwitches after insertion
  }
}, [deployedSuccess, deployData, thresholdInSeconds]);